-- =====================================================================
-- SkillSwap - database schema (aligned with "SkillSwap Report.pdf")
-- All dates are stored in UTC. Text columns are NVARCHAR so Arabic is stored correctly.
-- The original skillswap_schema_mssql.sql is left untouched.
-- =====================================================================
IF DB_ID(N'SkillSwap') IS NOT NULL
BEGIN ALTER DATABASE SkillSwap SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE SkillSwap; END
GO
CREATE DATABASE SkillSwap;
GO
USE SkillSwap;
GO
CREATE TABLE [User] (
    UserID        INT IDENTITY(1,1) PRIMARY KEY,
    first_name    NVARCHAR(50)  NOT NULL,
    last_name     NVARCHAR(50)  NOT NULL,
    Email         NVARCHAR(255) NOT NULL CONSTRAINT UQ_User_Email UNIQUE,
    PasswordHash  NVARCHAR(255) NOT NULL,
    [Role]        NVARCHAR(30)  NOT NULL CONSTRAINT CK_User_Role CHECK ([Role] IN ('Member','Admin')),
    Bio           NVARCHAR(1000) NULL,
    Country       NVARCHAR(100) NULL,
    TimeZone      NVARCHAR(64)  NULL,
    CreditBalance INT NOT NULL CONSTRAINT DF_User_Bal DEFAULT 0 CONSTRAINT CK_User_Bal CHECK (CreditBalance >= 0)
);
CREATE TABLE Skill_Category (CategoryID INT IDENTITY(1,1) PRIMARY KEY, CategoryName NVARCHAR(100) NOT NULL UNIQUE);
CREATE TABLE Skill (
    SkillID INT IDENTITY(1,1) PRIMARY KEY, SkillName NVARCHAR(100) NOT NULL, Description NVARCHAR(500) NULL,
    CategoryID INT NOT NULL REFERENCES Skill_Category(CategoryID),
    CONSTRAINT UQ_Skill UNIQUE (SkillName, CategoryID)
);
CREATE TABLE User_Skill (
    UserSkillID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL REFERENCES [User](UserID),
    SkillID INT NOT NULL REFERENCES Skill(SkillID),
    ProficiencyLevel NVARCHAR(20) NOT NULL CHECK (ProficiencyLevel IN ('Beginner','Intermediate','Advanced','Expert')),
    Experience NVARCHAR(500) NULL, Evidence NVARCHAR(500) NULL,
    RequiredCredits INT NOT NULL CHECK (RequiredCredits BETWEEN 1 AND 20),
    CONSTRAINT UQ_User_Skill UNIQUE (UserID, SkillID)
);
CREATE TABLE Wanted_Skill (
    WantedSkillID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL REFERENCES [User](UserID),
    SkillID INT NOT NULL REFERENCES Skill(SkillID),
    Priority INT NULL,
    CONSTRAINT UQ_Wanted UNIQUE (UserID, SkillID)
);
CREATE TABLE Availability (
    AvailabilityID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL REFERENCES [User](UserID),
    DayOfWeek NVARCHAR(3) NOT NULL CHECK (DayOfWeek IN ('Mon','Tue','Wed','Thu','Fri','Sat','Sun')),
    StartTime TIME NOT NULL, EndTime TIME NOT NULL,
    CONSTRAINT CK_Avail_Time CHECK (EndTime > StartTime)
);
CREATE TABLE Exchange_Request (
    RequestID INT IDENTITY(1,1) PRIMARY KEY,
    RequesterID INT NOT NULL REFERENCES [User](UserID),
    ReceiverID  INT NOT NULL REFERENCES [User](UserID),
    UserSkillID INT NOT NULL REFERENCES User_Skill(UserSkillID),
    AvailabilityID INT NOT NULL REFERENCES Availability(AvailabilityID),
    Credits INT NOT NULL CHECK (Credits > 0),
    Status NVARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (Status IN ('Pending','Accepted','Declined','Cancelled','Completed')),
    CreatedAt DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    SelectedStartDateTime DATETIME2(0) NOT NULL, SelectedEndDateTime DATETIME2(0) NOT NULL,
    CONSTRAINT CK_Req_NotSelf CHECK (RequesterID <> ReceiverID),
    CONSTRAINT CK_Req_Time CHECK (SelectedEndDateTime > SelectedStartDateTime)
);
-- Rule: UserSkill and Availability must belong to ReceiverID, and confirmed bookings must not overlap.
-- Enforce with a trigger (CHECK constraints cannot look at other tables).
GO
CREATE TRIGGER TR_Request_Rules ON Exchange_Request AFTER INSERT, UPDATE AS
BEGIN
    IF EXISTS (SELECT 1 FROM inserted i JOIN User_Skill us ON us.UserSkillID=i.UserSkillID WHERE us.UserID<>i.ReceiverID)
       OR EXISTS (SELECT 1 FROM inserted i JOIN Availability a ON a.AvailabilityID=i.AvailabilityID WHERE a.UserID<>i.ReceiverID)
    BEGIN RAISERROR('UserSkill and Availability must belong to the receiver (teacher).',16,1); ROLLBACK; RETURN; END
    IF EXISTS (SELECT 1 FROM inserted i JOIN Exchange_Request o ON o.ReceiverID=i.ReceiverID AND o.RequestID<>i.RequestID
               AND o.Status IN ('Accepted','Completed') AND o.SelectedStartDateTime<i.SelectedEndDateTime AND o.SelectedEndDateTime>i.SelectedStartDateTime
               WHERE i.Status IN ('Accepted','Completed'))
    BEGIN RAISERROR('Overlapping confirmed booking for this teacher.',16,1); ROLLBACK; RETURN; END
END
GO
CREATE TABLE Exchange_Session (
    SessionID INT IDENTITY(1,1) PRIMARY KEY,
    RequestID INT NOT NULL CONSTRAINT UQ_Session_Request UNIQUE REFERENCES Exchange_Request(RequestID),
    StartTime DATETIME2(0) NULL, EndTime DATETIME2(0) NULL,
    SessionStatus NVARCHAR(30) NOT NULL DEFAULT 'Scheduled' CHECK (SessionStatus IN ('Scheduled','Completed','Cancelled')),
    MeetingLink NVARCHAR(500) NULL
);
CREATE TABLE Review (
    ReviewID INT IDENTITY(1,1) PRIMARY KEY,
    SessionID  INT NOT NULL REFERENCES Exchange_Session(SessionID),
    ReviewerID INT NOT NULL REFERENCES [User](UserID),
    RevieweeID INT NOT NULL REFERENCES [User](UserID),
    Rating TINYINT NOT NULL CHECK (Rating BETWEEN 1 AND 5),
    ReviewText NVARCHAR(1000) NULL,
    CreatedAt DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT CK_Review_NotSelf CHECK (ReviewerID <> RevieweeID),
    CONSTRAINT UQ_Review UNIQUE (SessionID, ReviewerID, RevieweeID)
);
CREATE TABLE Notification (
    NotificationID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL REFERENCES [User](UserID),
    NotificationType NVARCHAR(30) NOT NULL, Message NVARCHAR(500) NOT NULL,
    IsRead BIT NOT NULL DEFAULT 0, CreatedAt DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    RequestID INT NULL REFERENCES Exchange_Request(RequestID),   -- what the notification is about (optional)
    ReviewID  INT NULL REFERENCES Review(ReviewID)
);
CREATE TABLE Credit_Transaction (
    TransactionID INT IDENTITY(1,1) PRIMARY KEY,
    UserID INT NOT NULL REFERENCES [User](UserID),
    SessionID INT NULL REFERENCES Exchange_Session(SessionID),
    Amount INT NOT NULL CHECK (Amount > 0),
    TransactionType NVARCHAR(20) NOT NULL CHECK (TransactionType IN ('Credit','Debit','Refund','Bonus','AdminAdjustment')),
    Direction SMALLINT NULL CHECK (Direction IN (-1, 1)),   -- only used by AdminAdjustment (+ add / - deduct)
    TransactionDate DATETIME2(0) NOT NULL DEFAULT SYSUTCDATETIME(),
    Note NVARCHAR(200) NULL,                                 -- reason for admin adjustments
    CONSTRAINT CK_Tx_Direction CHECK ((TransactionType = 'AdminAdjustment' AND Direction IS NOT NULL) OR (TransactionType <> 'AdminAdjustment' AND Direction IS NULL))
);
GO
