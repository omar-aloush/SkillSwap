-- =====================================================================
-- SkillSwap - Relational Database Schema (Figure 2 of the report)
-- Microsoft SQL Server (T-SQL)
-- Tables, column names and keys follow Figure 2 exactly.
-- =====================================================================

IF DB_ID(N'SkillSwap') IS NOT NULL
BEGIN
    ALTER DATABASE SkillSwap SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SkillSwap;
END
GO

CREATE DATABASE SkillSwap;
GO

USE SkillSwap;
GO

-- ---------------------------------------------------------------------
-- User
-- ---------------------------------------------------------------------
CREATE TABLE [User] (
    id              INT             IDENTITY(1,1) NOT NULL,
    first_name      VARCHAR(50)     NOT NULL,
    last_name       VARCHAR(50)     NOT NULL,
    CreditBalance   FLOAT           NOT NULL CONSTRAINT DF_User_CreditBalance DEFAULT 0,
    Country         VARCHAR(100)    NULL,
    TimeZone        VARCHAR(64)     NULL,
    Role            VARCHAR(30)     NOT NULL,
    passwordHash    VARCHAR(255)    NOT NULL,
    bio             VARCHAR(1000)   NULL,
    CONSTRAINT PK_User PRIMARY KEY (id)
);
GO

-- ---------------------------------------------------------------------
-- Category
-- ---------------------------------------------------------------------
CREATE TABLE Category (
    Category_id     INT             IDENTITY(1,1) NOT NULL,
    name            VARCHAR(100)    NOT NULL,
    CONSTRAINT PK_Category PRIMARY KEY (Category_id)
);
GO

-- ---------------------------------------------------------------------
-- Skill
-- ---------------------------------------------------------------------
CREATE TABLE Skill (
    Skill_id        INT             IDENTITY(1,1) NOT NULL,
    description     VARCHAR(500)    NULL,
    name            VARCHAR(100)    NOT NULL,
    Category_id     INT             NOT NULL,
    CONSTRAINT PK_Skill PRIMARY KEY (Skill_id),
    CONSTRAINT FK_Skill_Category FOREIGN KEY (Category_id)
        REFERENCES Category (Category_id)
);
GO

-- ---------------------------------------------------------------------
-- Userskill
-- ---------------------------------------------------------------------
CREATE TABLE Userskill (
    userskill_id    INT             IDENTITY(1,1) NOT NULL,
    skill_id        INT             NOT NULL,
    User_id         INT             NOT NULL,
    experience      VARCHAR(500)    NULL,
    requiredcredits INT             NOT NULL,
    Evidence        VARCHAR(500)    NULL,
    CONSTRAINT PK_Userskill PRIMARY KEY (userskill_id),
    CONSTRAINT FK_Userskill_Skill FOREIGN KEY (skill_id)
        REFERENCES Skill (Skill_id),
    CONSTRAINT FK_Userskill_User FOREIGN KEY (User_id)
        REFERENCES [User] (id)
);
GO

-- ---------------------------------------------------------------------
-- Wanted_skill  (composite primary key: user_id + skill_id)
-- ---------------------------------------------------------------------
CREATE TABLE Wanted_skill (
    user_id         INT             NOT NULL,
    skill_id        INT             NOT NULL,
    priority        INT             NULL,
    CONSTRAINT PK_Wanted_skill PRIMARY KEY (user_id, skill_id),
    CONSTRAINT FK_Wanted_skill_User FOREIGN KEY (user_id)
        REFERENCES [User] (id),
    CONSTRAINT FK_Wanted_skill_Skill FOREIGN KEY (skill_id)
        REFERENCES Skill (Skill_id)
);
GO

-- ---------------------------------------------------------------------
-- Exchange_request
-- (Figure 2 shows no Availability table, so Availability_id is a plain INT)
-- ---------------------------------------------------------------------
CREATE TABLE Exchange_request (
    request_id              INT             IDENTITY(1,1) NOT NULL,
    requester_id            INT             NOT NULL,
    reciever_id             INT             NOT NULL,
    status                  VARCHAR(30)     NOT NULL CONSTRAINT DF_Exchange_request_status DEFAULT 'Pending',
    userskill_id            INT             NOT NULL,
    credits                 INT             NOT NULL,
    Availability_id         INT             NOT NULL,
    CreatedAt               DATETIME2(0)    NULL CONSTRAINT DF_Exchange_request_CreatedAt DEFAULT SYSDATETIME(),
    SelectedStartDateTime   DATETIME2(0)    NULL,
    SelectedEndDateTime     DATETIME2(0)    NULL,
    CONSTRAINT PK_Exchange_request PRIMARY KEY (request_id),
    CONSTRAINT FK_Exchange_request_requester FOREIGN KEY (requester_id)
        REFERENCES [User] (id),
    CONSTRAINT FK_Exchange_request_reciever FOREIGN KEY (reciever_id)
        REFERENCES [User] (id),
    CONSTRAINT FK_Exchange_request_userskill FOREIGN KEY (userskill_id)
        REFERENCES Userskill (userskill_id)
);
GO

-- ---------------------------------------------------------------------
-- Exchange_session
-- ---------------------------------------------------------------------
CREATE TABLE Exchange_session (
    session_id      INT             IDENTITY(1,1) NOT NULL,
    Start_time      DATETIME2(0)    NULL,
    End_time        DATETIME2(0)    NULL,
    request_id      INT             NOT NULL,
    session_status  VARCHAR(30)     NULL,
    meeting_Link    VARCHAR(500)    NULL,
    CONSTRAINT PK_Exchange_session PRIMARY KEY (session_id),
    CONSTRAINT FK_Exchange_session_request FOREIGN KEY (request_id)
        REFERENCES Exchange_request (request_id)
);
GO

-- ---------------------------------------------------------------------
-- Review
-- ---------------------------------------------------------------------
CREATE TABLE Review (
    review_id           INT             IDENTITY(1,1) NOT NULL,
    session_id          INT             NOT NULL,
    reviewer_id         INT             NOT NULL,
    reviewee_id         INT             NOT NULL,
    ExchangeSession_id  INT             NULL,
    createdat           DATETIME2(0)    NULL CONSTRAINT DF_Review_createdat DEFAULT SYSDATETIME(),
    text                VARCHAR(1000)   NULL,
    rating              FLOAT           NULL,
    CONSTRAINT PK_Review PRIMARY KEY (review_id),
    CONSTRAINT FK_Review_session FOREIGN KEY (session_id)
        REFERENCES Exchange_session (session_id),
    CONSTRAINT FK_Review_reviewer FOREIGN KEY (reviewer_id)
        REFERENCES [User] (id),
    CONSTRAINT FK_Review_reviewee FOREIGN KEY (reviewee_id)
        REFERENCES [User] (id),
    CONSTRAINT FK_Review_ExchangeSession FOREIGN KEY (ExchangeSession_id)
        REFERENCES Exchange_session (session_id)
);
GO

-- ---------------------------------------------------------------------
-- Credit_transaction
-- ---------------------------------------------------------------------
CREATE TABLE Credit_transaction (
    transaction_id      INT             IDENTITY(1,1) NOT NULL,
    user_id             INT             NOT NULL,
    Transaction_date    DATETIME2(0)    NULL CONSTRAINT DF_Credit_transaction_date DEFAULT SYSDATETIME(),
    Amount              FLOAT           NOT NULL,
    exchangeRequest_id  INT             NOT NULL,
    request_id          INT             NULL,
    CONSTRAINT PK_Credit_transaction PRIMARY KEY (transaction_id),
    CONSTRAINT FK_Credit_transaction_user FOREIGN KEY (user_id)
        REFERENCES [User] (id),
    CONSTRAINT FK_Credit_transaction_request FOREIGN KEY (exchangeRequest_id)
        REFERENCES Exchange_request (request_id)
);
GO
