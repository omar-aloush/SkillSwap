-- =====================================================================
-- SkillSwap - every query / procedure the application needs (T-SQL)
-- Each block names the screen that uses it.  Parameters use @name.
-- =====================================================================
USE SkillSwap;
GO

/* ===================== 1. AUTH & PROFILE ============================ */

-- [Sign in] fetch the account by e-mail; the app compares the password hash
-- SELECT UserID, first_name, last_name, [Role], PasswordHash FROM [User] WHERE Email = @Email;

-- sp_RegisterUser: see section 15 (procedures called by the C# API)

-- [Profile] update own details
-- UPDATE [User] SET first_name=@first_name, last_name=@last_name, Country=@Country, TimeZone=@TimeZone, Bio=@Bio WHERE UserID=@UserID;

/* ===================== 2. DASHBOARD ================================= */

-- Headline numbers
CREATE OR ALTER PROCEDURE sp_DashboardStats @UserID INT AS
BEGIN
    SET NOCOUNT ON;
    SELECT
      (SELECT CreditBalance FROM [User] WHERE UserID=@UserID)                                          AS Balance,
      (SELECT COUNT(*) FROM Exchange_Session s JOIN Exchange_Request r ON r.RequestID=s.RequestID
        WHERE s.SessionStatus='Scheduled' AND @UserID IN (r.RequesterID, r.ReceiverID))                AS UpcomingSessions,
      (SELECT COUNT(*) FROM Exchange_Request WHERE ReceiverID=@UserID AND Status='Completed')          AS SessionsTaught,
      (SELECT ROUND(AVG(CAST(Rating AS FLOAT)),1) FROM Review WHERE RevieweeID=@UserID)               AS AvgRating,
      (SELECT COUNT(*) FROM Exchange_Request WHERE ReceiverID=@UserID AND Status='Pending')            AS PendingRequests;
END
GO

-- Credits earned / spent per month, last 6 months (bar chart)
CREATE OR ALTER PROCEDURE sp_CreditActivity @UserID INT AS
BEGIN
    SELECT FORMAT(TransactionDate,'yyyy-MM') AS Month,
           SUM(CASE WHEN TransactionType IN ('Credit','Bonus','Refund') OR Direction=1 THEN Amount ELSE 0 END) AS Earned,
           SUM(CASE WHEN TransactionType = 'Debit' OR Direction=-1 THEN Amount ELSE 0 END)                       AS Spent
    FROM Credit_Transaction
    WHERE UserID=@UserID AND TransactionDate >= DATEADD(MONTH,-6,SYSUTCDATETIME())
    GROUP BY FORMAT(TransactionDate,'yyyy-MM') ORDER BY Month;
END
GO

-- Upcoming sessions for the signed-in user
CREATE OR ALTER PROCEDURE sp_UpcomingSessions @UserID INT AS
BEGIN
    SELECT s.SessionID, s.StartTime, s.EndTime, s.MeetingLink, sk.SkillName,
           CASE WHEN r.RequesterID=@UserID THEN 'Learner' ELSE 'Teacher' END AS MyRole,
           o.first_name + ' ' + o.last_name AS OtherPerson
    FROM Exchange_Session s
    JOIN Exchange_Request r ON r.RequestID=s.RequestID
    JOIN User_Skill us ON us.UserSkillID=r.UserSkillID
    JOIN Skill sk ON sk.SkillID=us.SkillID
    JOIN [User] o ON o.UserID = CASE WHEN r.RequesterID=@UserID THEN r.ReceiverID ELSE r.RequesterID END
    WHERE s.SessionStatus='Scheduled' AND @UserID IN (r.RequesterID, r.ReceiverID)
    ORDER BY s.StartTime;
END
GO

-- Matches: teachers offering skills on my wishlist
CREATE OR ALTER PROCEDURE sp_WishlistMatches @UserID INT AS
BEGIN
    SELECT TOP 10 us.UserSkillID, u.UserID, u.first_name + ' ' + u.last_name AS Teacher, sk.SkillName,
           us.RequiredCredits, us.ProficiencyLevel,
           (SELECT ROUND(AVG(CAST(Rating AS FLOAT)),1) FROM Review WHERE RevieweeID=u.UserID) AS AvgRating
    FROM Wanted_Skill w
    JOIN User_Skill us ON us.SkillID=w.SkillID AND us.UserID<>@UserID
    JOIN [User] u ON u.UserID=us.UserID
    JOIN Skill sk ON sk.SkillID=w.SkillID
    WHERE w.UserID=@UserID
    ORDER BY w.Priority, AvgRating DESC;
END
GO

/* ===================== 3. EXPLORE SKILLS ============================ */

-- Catalogue with teacher count and lowest price; optional category + text filter
CREATE OR ALTER PROCEDURE sp_ExploreSkills @UserID INT, @CategoryID INT = NULL, @Search NVARCHAR(100) = NULL AS
BEGIN
    SELECT sk.SkillID, sk.SkillName, sk.Description, c.CategoryName,
           COUNT(us.UserSkillID) AS Teachers, MIN(us.RequiredCredits) AS FromCredits,
           CAST(CASE WHEN EXISTS (SELECT 1 FROM Wanted_Skill w WHERE w.UserID=@UserID AND w.SkillID=sk.SkillID) THEN 1 ELSE 0 END AS BIT) AS InWishlist
    FROM Skill sk
    JOIN Skill_Category c ON c.CategoryID=sk.CategoryID
    LEFT JOIN User_Skill us ON us.SkillID=sk.SkillID AND us.UserID<>@UserID
    WHERE (@CategoryID IS NULL OR sk.CategoryID=@CategoryID)
      AND (@Search IS NULL OR sk.SkillName LIKE '%'+@Search+'%' OR sk.Description LIKE '%'+@Search+'%')
    GROUP BY sk.SkillID, sk.SkillName, sk.Description, c.CategoryName
    ORDER BY Teachers DESC, sk.SkillName;
END
GO

-- Teachers of one skill
CREATE OR ALTER PROCEDURE sp_TeachersForSkill @SkillID INT, @UserID INT AS
BEGIN
    SELECT us.UserSkillID, u.UserID, u.first_name + ' ' + u.last_name AS Teacher, u.Country,
           us.ProficiencyLevel, us.Experience, us.Evidence, us.RequiredCredits,
           (SELECT ROUND(AVG(CAST(Rating AS FLOAT)),1) FROM Review WHERE RevieweeID=u.UserID) AS AvgRating,
           (SELECT COUNT(*) FROM Review WHERE RevieweeID=u.UserID) AS ReviewCount
    FROM User_Skill us JOIN [User] u ON u.UserID=us.UserID
    WHERE us.SkillID=@SkillID AND us.UserID<>@UserID
    ORDER BY AvgRating DESC, us.RequiredCredits;
END
GO

/* ===================== 4. COMMUNITY ================================= */

-- Member directory
CREATE OR ALTER PROCEDURE sp_Members @UserID INT, @Country NVARCHAR(100) = NULL, @Search NVARCHAR(100) = NULL AS
BEGIN
    SELECT u.UserID, u.first_name, u.last_name, u.Country, u.Bio,
           (SELECT ROUND(AVG(CAST(Rating AS FLOAT)),1) FROM Review WHERE RevieweeID=u.UserID) AS AvgRating,
           (SELECT COUNT(*) FROM User_Skill WHERE UserID=u.UserID) AS SkillsOffered
    FROM [User] u
    WHERE u.UserID<>@UserID AND (@Country IS NULL OR u.Country=@Country)
      AND (@Search IS NULL OR u.first_name+' '+u.last_name LIKE '%'+@Search+'%')
    ORDER BY u.first_name;
END
GO

-- Member profile: offers, wishlist, reviews, availability
CREATE OR ALTER PROCEDURE sp_MemberProfile @MemberID INT AS
BEGIN
    SELECT UserID, first_name, last_name, Country, TimeZone, Bio FROM [User] WHERE UserID=@MemberID;
    SELECT us.UserSkillID, sk.SkillName, us.ProficiencyLevel, us.Experience, us.Evidence, us.RequiredCredits
      FROM User_Skill us JOIN Skill sk ON sk.SkillID=us.SkillID WHERE us.UserID=@MemberID;
    SELECT sk.SkillName, w.Priority FROM Wanted_Skill w JOIN Skill sk ON sk.SkillID=w.SkillID WHERE w.UserID=@MemberID ORDER BY w.Priority;
    SELECT v.Rating, v.ReviewText, v.CreatedAt, r.first_name + ' ' + r.last_name AS Reviewer
      FROM Review v JOIN [User] r ON r.UserID=v.ReviewerID WHERE v.RevieweeID=@MemberID ORDER BY v.CreatedAt DESC;
    SELECT AvailabilityID, DayOfWeek, StartTime, EndTime FROM Availability WHERE UserID=@MemberID;
END
GO

/* ===================== 5. MY SKILLS (User_Skill) ==================== */

CREATE OR ALTER PROCEDURE sp_MySkills @UserID INT AS
    SELECT us.UserSkillID, sk.SkillID, sk.SkillName, c.CategoryName, us.ProficiencyLevel, us.Experience, us.Evidence, us.RequiredCredits
    FROM User_Skill us JOIN Skill sk ON sk.SkillID=us.SkillID JOIN Skill_Category c ON c.CategoryID=sk.CategoryID
    WHERE us.UserID=@UserID ORDER BY sk.SkillName;
GO
-- INSERT INTO User_Skill (UserID, SkillID, ProficiencyLevel, Experience, Evidence, RequiredCredits) VALUES (@UserID,@SkillID,@Level,@Exp,@Evidence,@Credits);
-- UPDATE User_Skill SET ProficiencyLevel=@Level, Experience=@Exp, Evidence=@Evidence, RequiredCredits=@Credits WHERE UserSkillID=@UserSkillID AND UserID=@UserID;
-- DELETE FROM User_Skill WHERE UserSkillID=@UserSkillID AND UserID=@UserID
--   AND NOT EXISTS (SELECT 1 FROM Exchange_Request WHERE UserSkillID=@UserSkillID);   -- history is protected

/* ===================== 6. WISHLIST (Wanted_Skill) =================== */

CREATE OR ALTER PROCEDURE sp_MyWishlist @UserID INT AS
    SELECT w.SkillID, sk.SkillName, c.CategoryName, w.Priority,
           (SELECT COUNT(*) FROM User_Skill us WHERE us.SkillID=w.SkillID AND us.UserID<>@UserID) AS Teachers,
           (SELECT MIN(RequiredCredits) FROM User_Skill us WHERE us.SkillID=w.SkillID AND us.UserID<>@UserID) AS FromCredits
    FROM Wanted_Skill w JOIN Skill sk ON sk.SkillID=w.SkillID JOIN Skill_Category c ON c.CategoryID=sk.CategoryID
    WHERE w.UserID=@UserID ORDER BY w.Priority;
GO
-- INSERT INTO Wanted_Skill (UserID, SkillID, Priority) VALUES (@UserID, @SkillID, (SELECT ISNULL(MAX(Priority),0)+1 FROM Wanted_Skill WHERE UserID=@UserID));
-- DELETE FROM Wanted_Skill WHERE UserID=@UserID AND SkillID=@SkillID;
-- UPDATE Wanted_Skill SET Priority=@Priority WHERE UserID=@UserID AND SkillID=@SkillID;

/* ===================== 7. AVAILABILITY ============================== */

-- sp_AddAvailability: see section 15 (procedures called by the C# API)
-- DELETE FROM Availability WHERE AvailabilityID=@AvailabilityID AND UserID=@UserID
--   AND NOT EXISTS (SELECT 1 FROM Exchange_Request WHERE AvailabilityID=@AvailabilityID);

/* ===================== 8. REQUESTS ================================== */

-- [Request modal] slot occurrences already confirmed for a teacher (so the UI can grey them out)
-- SELECT SelectedStartDateTime, SelectedEndDateTime FROM Exchange_Request
--  WHERE ReceiverID=@TeacherID AND Status IN ('Accepted','Completed') AND SelectedStartDateTime > SYSUTCDATETIME();

-- sp_CreateRequest: see section 15 (procedures called by the C# API)

-- sp_RespondToRequest: see section 15 (procedures called by the C# API)

-- sp_CancelRequest: see section 15 (procedures called by the C# API)

-- Inbox (@Direction = 'in') and outbox ('out'), optional status filter
CREATE OR ALTER PROCEDURE sp_MyRequests @UserID INT, @Direction NVARCHAR(3), @Status NVARCHAR(30) = NULL AS
    SELECT r.RequestID, r.Status, r.Credits, r.CreatedAt, r.SelectedStartDateTime, r.SelectedEndDateTime, sk.SkillName,
           o.UserID AS OtherUserID, o.first_name + ' ' + o.last_name AS OtherPerson
    FROM Exchange_Request r
    JOIN User_Skill us ON us.UserSkillID=r.UserSkillID JOIN Skill sk ON sk.SkillID=us.SkillID
    JOIN [User] o ON o.UserID = CASE WHEN @Direction='in' THEN r.RequesterID ELSE r.ReceiverID END
    WHERE (@Direction='in' AND r.ReceiverID=@UserID OR @Direction='out' AND r.RequesterID=@UserID)
      AND (@Status IS NULL OR r.Status=@Status)
    ORDER BY r.CreatedAt DESC;
GO

/* ===================== 9. SESSIONS ================================== */

CREATE OR ALTER PROCEDURE sp_MySessions @UserID INT, @Status NVARCHAR(30) AS
    SELECT s.SessionID, s.StartTime, s.EndTime, s.SessionStatus, s.MeetingLink, sk.SkillName,
           CASE WHEN r.RequesterID=@UserID THEN 'Learner' ELSE 'Teacher' END AS MyRole,
           o.UserID AS OtherUserID, o.first_name + ' ' + o.last_name AS OtherPerson,
           CAST(CASE WHEN EXISTS (SELECT 1 FROM Review v WHERE v.SessionID=s.SessionID AND v.ReviewerID=@UserID) THEN 1 ELSE 0 END AS BIT) AS Reviewed
    FROM Exchange_Session s
    JOIN Exchange_Request r ON r.RequestID=s.RequestID
    JOIN User_Skill us ON us.UserSkillID=r.UserSkillID JOIN Skill sk ON sk.SkillID=us.SkillID
    JOIN [User] o ON o.UserID = CASE WHEN r.RequesterID=@UserID THEN r.ReceiverID ELSE r.RequesterID END
    WHERE @UserID IN (r.RequesterID, r.ReceiverID) AND s.SessionStatus=@Status
    ORDER BY s.StartTime DESC;
GO

-- sp_CompleteSession: see section 15 (procedures called by the C# API)

/* ===================== 10. REVIEWS ================================== */

-- sp_AddReview: see section 15 (procedures called by the C# API)

-- Reviews received / written + rating distribution
-- SELECT v.*, u.first_name+' '+u.last_name AS Reviewer FROM Review v JOIN [User] u ON u.UserID=v.ReviewerID WHERE v.RevieweeID=@UserID ORDER BY v.CreatedAt DESC;
-- SELECT v.*, u.first_name+' '+u.last_name AS Reviewee FROM Review v JOIN [User] u ON u.UserID=v.RevieweeID WHERE v.ReviewerID=@UserID ORDER BY v.CreatedAt DESC;
-- SELECT Rating, COUNT(*) AS Total FROM Review WHERE RevieweeID=@UserID GROUP BY Rating ORDER BY Rating DESC;

/* ===================== 11. WALLET =================================== */

CREATE OR ALTER PROCEDURE sp_Wallet @UserID INT AS
BEGIN
    SELECT CreditBalance FROM [User] WHERE UserID=@UserID;
    SELECT SUM(CASE WHEN TransactionType IN ('Credit','Bonus','Refund') OR Direction=1 THEN Amount ELSE 0 END) AS TotalEarned,
           SUM(CASE WHEN TransactionType='Debit' OR Direction=-1 THEN Amount ELSE 0 END) AS TotalSpent
      FROM Credit_Transaction WHERE UserID=@UserID;
    SELECT t.TransactionID, t.TransactionType, t.Amount, t.TransactionDate, sk.SkillName
    FROM Credit_Transaction t
    LEFT JOIN Exchange_Session s ON s.SessionID=t.SessionID
    LEFT JOIN Exchange_Request r ON r.RequestID=s.RequestID
    LEFT JOIN User_Skill us ON us.UserSkillID=r.UserSkillID
    LEFT JOIN Skill sk ON sk.SkillID=us.SkillID
    WHERE t.UserID=@UserID ORDER BY t.TransactionDate DESC;
END
GO

/* ===================== 12. NOTIFICATIONS ============================ */

-- SELECT NotificationID, NotificationType, Message, IsRead, CreatedAt FROM Notification WHERE UserID=@UserID ORDER BY CreatedAt DESC;
-- SELECT COUNT(*) FROM Notification WHERE UserID=@UserID AND IsRead=0;          -- bell badge
-- UPDATE Notification SET IsRead=1 WHERE UserID=@UserID AND (@NotificationID IS NULL OR NotificationID=@NotificationID);

/* ===================== 13. ADMIN ==================================== */

-- sp_AdminAdjustCredits: see section 15 (procedures called by the C# API)
-- SELECT u.UserID, u.first_name, u.last_name, u.Email, u.Country, u.[Role], u.CreditBalance FROM [User] u ORDER BY u.UserID;
-- SELECT SUM(CreditBalance) AS CreditsInCirculation, COUNT(*) AS Members FROM [User];

/* ===================== 14. ANALYTICS / REPORT QUERIES =============== */

-- Top-rated teachers (at least 2 reviews)
SELECT TOP 5 u.first_name + ' ' + u.last_name AS Teacher, ROUND(AVG(CAST(v.Rating AS FLOAT)),2) AS AvgRating, COUNT(*) AS Reviews
FROM Review v JOIN [User] u ON u.UserID=v.RevieweeID GROUP BY u.UserID, u.first_name, u.last_name HAVING COUNT(*) >= 2 ORDER BY AvgRating DESC, Reviews DESC;

-- Most in-demand skills (wanted vs offered)
SELECT sk.SkillName, COUNT(DISTINCT w.UserID) AS Wanted, COUNT(DISTINCT us.UserID) AS Offered
FROM Skill sk LEFT JOIN Wanted_Skill w ON w.SkillID=sk.SkillID LEFT JOIN User_Skill us ON us.SkillID=sk.SkillID
GROUP BY sk.SkillName ORDER BY Wanted DESC;

-- Requests by status
SELECT Status, COUNT(*) AS Total FROM Exchange_Request GROUP BY Status;

-- Sessions and credits per category
SELECT c.CategoryName, COUNT(s.SessionID) AS CompletedSessions, SUM(r.Credits) AS CreditsMoved
FROM Exchange_Session s JOIN Exchange_Request r ON r.RequestID=s.RequestID
JOIN User_Skill us ON us.UserSkillID=r.UserSkillID JOIN Skill sk ON sk.SkillID=us.SkillID JOIN Skill_Category c ON c.CategoryID=sk.CategoryID
WHERE s.SessionStatus='Completed' GROUP BY c.CategoryName ORDER BY CompletedSessions DESC;

-- Ledger audit: stored balance must equal the sum of the ledger (should return 0 rows)
SELECT u.UserID, u.CreditBalance, ISNULL(l.Net,0) AS LedgerBalance
FROM [User] u
LEFT JOIN (SELECT UserID, SUM(CASE WHEN TransactionType='Debit' OR Direction=-1 THEN -Amount ELSE Amount END) AS Net
           FROM Credit_Transaction GROUP BY UserID) l ON l.UserID=u.UserID
WHERE u.CreditBalance <> ISNULL(l.Net,0);
GO

/* =====================================================================
   15. PROCEDURES CALLED BY THE C# WEB API (backend/)
   Errors use THROW 500xx with a short code (for example 'booked'). The API returns the
   code to the web app, which shows the message in English or Arabic.
   ===================================================================== */

CREATE OR ALTER PROCEDURE sp_GetUserByEmail @Email NVARCHAR(255) AS
    SELECT UserID, first_name, last_name, Email, PasswordHash, [Role] FROM [User] WHERE Email = @Email;
GO

-- [Register] create the account and its 30-credit welcome bonus in one transaction (@Role is set only by sp_CreateAdmin)
CREATE OR ALTER PROCEDURE sp_RegisterUser
    @first_name NVARCHAR(50), @last_name NVARCHAR(50), @Email NVARCHAR(255), @PasswordHash NVARCHAR(255),
    @Country NVARCHAR(100), @TimeZone NVARCHAR(64), @Bio NVARCHAR(1000) = NULL, @Role NVARCHAR(30) = 'Member'
AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    IF EXISTS (SELECT 1 FROM [User] WHERE Email = @Email) THROW 50001, 'err_email_taken', 1;
    BEGIN TRAN;
        INSERT INTO [User] (first_name, last_name, Email, PasswordHash, [Role], Bio, Country, TimeZone, CreditBalance)
        VALUES (@first_name, @last_name, @Email, @PasswordHash, @Role, @Bio, @Country, @TimeZone, 30);
        DECLARE @id INT = SCOPE_IDENTITY();
        INSERT INTO Credit_Transaction (UserID, SessionID, Amount, TransactionType) VALUES (@id, NULL, 30, 'Bonus');
    COMMIT;
    SELECT @id AS UserID;
END
GO

-- [App start] everything the signed-in member's screens need, in 9 result sets.
-- Private data is filtered: e-mails only for yourself (or admins), sessions/ledger/notifications only your own,
-- and the learner of other people's bookings is hidden.
CREATE OR ALTER PROCEDURE sp_Bootstrap @UserID INT AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @admin BIT = CASE WHEN EXISTS (SELECT 1 FROM [User] WHERE UserID = @UserID AND [Role] = 'Admin') THEN 1 ELSE 0 END;
    SELECT UserID, first_name, last_name, CASE WHEN @admin = 1 OR UserID = @UserID THEN Email END AS Email, [Role], Bio, Country, TimeZone, CreditBalance FROM [User];
    SELECT UserSkillID, UserID, SkillID, ProficiencyLevel, Experience, Evidence, RequiredCredits FROM User_Skill;
    SELECT AvailabilityID, UserID, DayOfWeek, StartTime, EndTime FROM Availability;
    SELECT UserID, SkillID, Priority FROM Wanted_Skill WHERE UserID = @UserID;
    SELECT RequestID, CASE WHEN @UserID IN (RequesterID, ReceiverID) THEN RequesterID END AS RequesterID, ReceiverID, UserSkillID, AvailabilityID,
           Credits, Status, CreatedAt, SelectedStartDateTime, SelectedEndDateTime
    FROM Exchange_Request;
    SELECT s.SessionID, s.RequestID, s.SessionStatus, s.MeetingLink FROM Exchange_Session s
    JOIN Exchange_Request r ON r.RequestID = s.RequestID WHERE @UserID IN (r.RequesterID, r.ReceiverID);
    SELECT v.ReviewID, s.RequestID, v.ReviewerID, v.RevieweeID, v.Rating, v.ReviewText, v.CreatedAt FROM Review v JOIN Exchange_Session s ON s.SessionID = v.SessionID;
    SELECT t.TransactionID, t.UserID, s.RequestID, t.Amount, t.TransactionType, t.Direction, t.Note, t.TransactionDate
    FROM Credit_Transaction t LEFT JOIN Exchange_Session s ON s.SessionID = t.SessionID WHERE t.UserID = @UserID;
    SELECT NotificationID, NotificationType, IsRead, CreatedAt, RequestID, ReviewID FROM Notification WHERE UserID = @UserID ORDER BY CreatedAt DESC;
END
GO

-- [Booking] learner requests one occurrence of a teacher's weekly slot. Price is copied from User_Skill.
CREATE OR ALTER PROCEDURE sp_CreateRequest @RequesterID INT, @UserSkillID INT, @AvailabilityID INT, @Start DATETIME2(0) AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Teacher INT, @Price INT, @Len INT, @End DATETIME2(0);
    SELECT @Teacher = UserID, @Price = RequiredCredits FROM User_Skill WHERE UserSkillID = @UserSkillID;
    IF @Teacher IS NULL THROW 50010, 'not_found', 1;
    IF @Teacher = @RequesterID THROW 50011, 'self_book', 1;
    SELECT @Len = DATEDIFF(MINUTE, StartTime, EndTime) FROM Availability WHERE AvailabilityID = @AvailabilityID AND UserID = @Teacher;
    IF @Len IS NULL THROW 50012, 'slot_not_teacher', 1;
    IF @Start <= SYSUTCDATETIME() THROW 50013, 'err_past', 1;
    SET @End = DATEADD(MINUTE, @Len, @Start);
    IF (SELECT CreditBalance FROM [User] WHERE UserID = @RequesterID) < @Price THROW 50014, 'not_enough', 1;
    IF EXISTS (SELECT 1 FROM Exchange_Request WHERE ReceiverID = @Teacher AND Status IN ('Accepted', 'Completed') AND SelectedStartDateTime < @End AND SelectedEndDateTime > @Start)
        THROW 50015, 'booked', 1;
    IF EXISTS (SELECT 1 FROM Exchange_Request WHERE RequesterID = @RequesterID AND ReceiverID = @Teacher AND Status = 'Pending' AND SelectedStartDateTime = @Start)
        THROW 50016, 'requested', 1;
    BEGIN TRAN;
        INSERT INTO Exchange_Request (RequesterID, ReceiverID, UserSkillID, AvailabilityID, Credits, Status, SelectedStartDateTime, SelectedEndDateTime)
        VALUES (@RequesterID, @Teacher, @UserSkillID, @AvailabilityID, @Price, 'Pending', @Start, @End);
        DECLARE @rid INT = SCOPE_IDENTITY();
        INSERT INTO Notification (UserID, NotificationType, Message, RequestID)
        SELECT @Teacher, 'request', u.first_name + N' requested a ' + sk.SkillName + N' session', @rid
        FROM [User] u CROSS JOIN User_Skill us JOIN Skill sk ON sk.SkillID = us.SkillID WHERE u.UserID = @RequesterID AND us.UserSkillID = @UserSkillID;
    COMMIT;
    SELECT @rid AS RequestID;
END
GO

-- [Teaching] accept or decline. Accepting creates exactly one session and is refused on overlap.
CREATE OR ALTER PROCEDURE sp_RespondToRequest @RequestID INT, @TeacherID INT, @Accept BIT AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @Learner INT, @S DATETIME2(0), @E DATETIME2(0);
    SELECT @Learner = RequesterID, @S = SelectedStartDateTime, @E = SelectedEndDateTime
    FROM Exchange_Request WHERE RequestID = @RequestID AND ReceiverID = @TeacherID AND Status = 'Pending';
    IF @Learner IS NULL THROW 50020, 'not_pending', 1;
    IF @Accept = 1 AND EXISTS (SELECT 1 FROM Exchange_Request WHERE ReceiverID = @TeacherID AND RequestID <> @RequestID AND Status IN ('Accepted', 'Completed') AND SelectedStartDateTime < @E AND SelectedEndDateTime > @S)
        THROW 50021, 'conflict', 1;
    BEGIN TRAN;
        UPDATE Exchange_Request SET Status = CASE WHEN @Accept = 1 THEN 'Accepted' ELSE 'Declined' END WHERE RequestID = @RequestID;
        IF @Accept = 1
            INSERT INTO Exchange_Session (RequestID, StartTime, EndTime, SessionStatus, MeetingLink)
            VALUES (@RequestID, @S, @E, 'Scheduled', N'https://meet.skillswap.app/' + LOWER(LEFT(CONVERT(NVARCHAR(36), NEWID()), 8)));
        INSERT INTO Notification (UserID, NotificationType, Message, RequestID)
        SELECT @Learner, CASE WHEN @Accept = 1 THEN 'accepted' ELSE 'declined' END,
               u.first_name + CASE WHEN @Accept = 1 THEN N' confirmed' ELSE N' declined' END + N' your request', @RequestID
        FROM [User] u WHERE u.UserID = @TeacherID;
    COMMIT;
END
GO

CREATE OR ALTER PROCEDURE sp_CancelRequest @RequestID INT, @RequesterID INT AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    IF NOT EXISTS (SELECT 1 FROM Exchange_Request WHERE RequestID = @RequestID AND RequesterID = @RequesterID AND Status IN ('Pending', 'Accepted'))
        THROW 50030, 'not_cancellable', 1;
    BEGIN TRAN;
        UPDATE Exchange_Request SET Status = 'Cancelled' WHERE RequestID = @RequestID;
        UPDATE Exchange_Session SET SessionStatus = 'Cancelled' WHERE RequestID = @RequestID AND SessionStatus = 'Scheduled';
    COMMIT;
END
GO

-- [Complete] one transaction: learner Debit + teacher Credit, both balances, session and request status
CREATE OR ALTER PROCEDURE sp_CompleteSession @RequestID INT, @LearnerID INT AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @sid INT, @teacher INT, @credits INT;
    SELECT @sid = s.SessionID, @teacher = r.ReceiverID, @credits = r.Credits
    FROM Exchange_Session s JOIN Exchange_Request r ON r.RequestID = s.RequestID
    WHERE r.RequestID = @RequestID AND r.RequesterID = @LearnerID AND s.SessionStatus = 'Scheduled';
    IF @sid IS NULL THROW 50040, 'not_scheduled', 1;
    IF (SELECT CreditBalance FROM [User] WHERE UserID = @LearnerID) < @credits THROW 50041, 'not_enough', 1;
    BEGIN TRAN;
        UPDATE [User] SET CreditBalance = CreditBalance - @credits WHERE UserID = @LearnerID;
        UPDATE [User] SET CreditBalance = CreditBalance + @credits WHERE UserID = @teacher;
        INSERT INTO Credit_Transaction (UserID, SessionID, Amount, TransactionType) VALUES (@LearnerID, @sid, @credits, 'Debit'), (@teacher, @sid, @credits, 'Credit');
        UPDATE Exchange_Session SET SessionStatus = 'Completed' WHERE SessionID = @sid;
        UPDATE Exchange_Request SET Status = 'Completed' WHERE RequestID = @RequestID;
        INSERT INTO Notification (UserID, NotificationType, Message, RequestID) VALUES (@teacher, 'done', N'Session completed', @RequestID);
    COMMIT;
END
GO

-- [Review] participant of a completed session, never yourself, once per session and recipient
CREATE OR ALTER PROCEDURE sp_AddReview @RequestID INT, @ReviewerID INT, @Rating TINYINT, @Text NVARCHAR(1000) = NULL AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @sid INT, @to INT;
    SELECT @sid = s.SessionID, @to = CASE WHEN r.RequesterID = @ReviewerID THEN r.ReceiverID WHEN r.ReceiverID = @ReviewerID THEN r.RequesterID END
    FROM Exchange_Session s JOIN Exchange_Request r ON r.RequestID = s.RequestID WHERE r.RequestID = @RequestID AND s.SessionStatus = 'Completed';
    IF @to IS NULL THROW 50050, 'not_participant', 1;
    IF @Rating NOT BETWEEN 1 AND 5 THROW 50051, 'err_rating', 1;
    IF EXISTS (SELECT 1 FROM Review WHERE SessionID = @sid AND ReviewerID = @ReviewerID AND RevieweeID = @to) THROW 50052, 'already_rated', 1;
    BEGIN TRAN;
        INSERT INTO Review (SessionID, ReviewerID, RevieweeID, Rating, ReviewText) VALUES (@sid, @ReviewerID, @to, @Rating, @Text);
        DECLARE @vid INT = SCOPE_IDENTITY();
        INSERT INTO Notification (UserID, NotificationType, Message, ReviewID) SELECT @to, 'review', first_name + N' left you a review', @vid FROM [User] WHERE UserID = @ReviewerID;
    COMMIT;
END
GO

-- [My skills] insert when @UserSkillID is NULL, otherwise update (owner only)
CREATE OR ALTER PROCEDURE sp_SaveUserSkill @UserSkillID INT = NULL, @UserID INT, @SkillID INT, @Level NVARCHAR(20), @Experience NVARCHAR(500), @Evidence NVARCHAR(500), @Credits INT AS
BEGIN
    SET NOCOUNT ON;
    IF @UserSkillID IS NULL
    BEGIN
        IF EXISTS (SELECT 1 FROM User_Skill WHERE UserID = @UserID AND SkillID = @SkillID) THROW 50060, 'err_duplicate', 1;
        INSERT INTO User_Skill (UserID, SkillID, ProficiencyLevel, Experience, Evidence, RequiredCredits) VALUES (@UserID, @SkillID, @Level, @Experience, @Evidence, @Credits);
        SELECT CAST(SCOPE_IDENTITY() AS INT) AS UserSkillID; RETURN;
    END
    UPDATE User_Skill SET ProficiencyLevel = @Level, Experience = @Experience, Evidence = @Evidence, RequiredCredits = @Credits WHERE UserSkillID = @UserSkillID AND UserID = @UserID;
    IF @@ROWCOUNT = 0 THROW 50061, 'not_found', 1;
    SELECT @UserSkillID AS UserSkillID;
END
GO

CREATE OR ALTER PROCEDURE sp_DeleteUserSkill @UserSkillID INT, @UserID INT AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Exchange_Request WHERE UserSkillID = @UserSkillID) THROW 50062, 'in_use', 1;   -- history is protected
    DELETE FROM User_Skill WHERE UserSkillID = @UserSkillID AND UserID = @UserID;
    IF @@ROWCOUNT = 0 THROW 50063, 'not_found', 1;
END
GO

CREATE OR ALTER PROCEDURE sp_AddAvailability @UserID INT, @DayOfWeek NVARCHAR(3), @StartTime TIME, @EndTime TIME AS
BEGIN
    SET NOCOUNT ON;
    IF @EndTime <= @StartTime THROW 50070, 'err_slot_order', 1;
    IF EXISTS (SELECT 1 FROM Availability WHERE UserID = @UserID AND DayOfWeek = @DayOfWeek AND StartTime < @EndTime AND EndTime > @StartTime) THROW 50071, 'err_slot_overlap', 1;
    INSERT INTO Availability (UserID, DayOfWeek, StartTime, EndTime) VALUES (@UserID, @DayOfWeek, @StartTime, @EndTime);
    SELECT CAST(SCOPE_IDENTITY() AS INT) AS AvailabilityID;
END
GO

CREATE OR ALTER PROCEDURE sp_DeleteAvailability @AvailabilityID INT, @UserID INT AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Exchange_Request WHERE AvailabilityID = @AvailabilityID) THROW 50072, 'slot_in_use', 1;
    DELETE FROM Availability WHERE AvailabilityID = @AvailabilityID AND UserID = @UserID;
    IF @@ROWCOUNT = 0 THROW 50073, 'not_found', 1;
END
GO

CREATE OR ALTER PROCEDURE sp_AddWanted @UserID INT, @SkillID INT AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM Wanted_Skill WHERE UserID = @UserID AND SkillID = @SkillID) THROW 50080, 'err_duplicate', 1;
    INSERT INTO Wanted_Skill (UserID, SkillID, Priority) VALUES (@UserID, @SkillID, (SELECT ISNULL(MAX(Priority), 0) + 1 FROM Wanted_Skill WHERE UserID = @UserID));
END
GO

CREATE OR ALTER PROCEDURE sp_RemoveWanted @UserID INT, @SkillID INT AS
BEGIN
    SET NOCOUNT ON;
    DELETE FROM Wanted_Skill WHERE UserID = @UserID AND SkillID = @SkillID;
    WITH o AS (SELECT Priority, ROW_NUMBER() OVER (ORDER BY Priority) AS n FROM Wanted_Skill WHERE UserID = @UserID) UPDATE o SET Priority = n;
END
GO

-- @Direction -1 moves the skill up the list, +1 moves it down
CREATE OR ALTER PROCEDURE sp_MoveWanted @UserID INT, @SkillID INT, @Direction INT AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    DECLARE @p INT = (SELECT Priority FROM Wanted_Skill WHERE UserID = @UserID AND SkillID = @SkillID);
    DECLARE @other INT = (SELECT SkillID FROM Wanted_Skill WHERE UserID = @UserID AND Priority = @p + @Direction);
    IF @p IS NULL OR @other IS NULL RETURN;
    BEGIN TRAN;
        UPDATE Wanted_Skill SET Priority = @p WHERE UserID = @UserID AND SkillID = @other;
        UPDATE Wanted_Skill SET Priority = @p + @Direction WHERE UserID = @UserID AND SkillID = @SkillID;
    COMMIT;
END
GO

CREATE OR ALTER PROCEDURE sp_UpdateProfile @UserID INT, @first_name NVARCHAR(50), @last_name NVARCHAR(50), @Country NVARCHAR(100), @TimeZone NVARCHAR(64), @Bio NVARCHAR(1000) AS
    UPDATE [User] SET first_name = @first_name, last_name = @last_name, Country = @Country, TimeZone = @TimeZone, Bio = @Bio WHERE UserID = @UserID;
GO

CREATE OR ALTER PROCEDURE sp_MarkNotificationsRead @UserID INT, @NotificationID INT = NULL AS
    UPDATE Notification SET IsRead = 1 WHERE UserID = @UserID AND (@NotificationID IS NULL OR NotificationID = @NotificationID);
GO

-- [Admin] add or deduct credits with a reason; written to the ledger as AdminAdjustment
CREATE OR ALTER PROCEDURE sp_AdminAdjustCredits @AdminID INT, @UserID INT, @Amount INT, @Reason NVARCHAR(200) AS
BEGIN
    SET NOCOUNT ON; SET XACT_ABORT ON;
    IF NOT EXISTS (SELECT 1 FROM [User] WHERE UserID = @AdminID AND [Role] = 'Admin') THROW 50090, 'admins_only', 1;
    IF @Amount = 0 THROW 50091, 'err_amount', 1;
    IF (SELECT CreditBalance FROM [User] WHERE UserID = @UserID) + @Amount < 0 THROW 50092, 'err_overdraft', 1;
    BEGIN TRAN;
        UPDATE [User] SET CreditBalance = CreditBalance + @Amount WHERE UserID = @UserID;
        INSERT INTO Credit_Transaction (UserID, SessionID, Amount, TransactionType, Direction, Note) VALUES (@UserID, NULL, ABS(@Amount), 'AdminAdjustment', SIGN(@Amount), @Reason);
        INSERT INTO Notification (UserID, NotificationType, Message) VALUES (@UserID, 'admin', N'An admin adjusted your balance');
    COMMIT;
END
GO

/* =====================================================================
   16. ACCOUNT SECURITY AND REPORTS (called by the C# Web API)
   ===================================================================== */

-- [Change password] the API verifies the current password against this hash first
CREATE OR ALTER PROCEDURE sp_GetAccount @UserID INT AS
    SELECT UserID, first_name, last_name, Email, PasswordHash, [Role] FROM [User] WHERE UserID = @UserID;
GO

CREATE OR ALTER PROCEDURE sp_ChangePassword @UserID INT, @PasswordHash NVARCHAR(255) AS
BEGIN
    SET NOCOUNT ON;
    UPDATE [User] SET PasswordHash = @PasswordHash WHERE UserID = @UserID;
    IF @@ROWCOUNT = 0 THROW 50100, 'not_found', 1;
    INSERT INTO Notification (UserID, NotificationType, Message) VALUES (@UserID, 'password', N'Your password was changed');
END
GO

-- [Administration] an admin creates another admin account. Only the first admin is created by the seed script.
CREATE OR ALTER PROCEDURE sp_CreateAdmin
    @AdminID INT, @first_name NVARCHAR(50), @last_name NVARCHAR(50), @Email NVARCHAR(255), @PasswordHash NVARCHAR(255),
    @Country NVARCHAR(100), @TimeZone NVARCHAR(64)
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM [User] WHERE UserID = @AdminID AND [Role] = 'Admin') THROW 50090, 'admins_only', 1;
    EXEC sp_RegisterUser @first_name, @last_name, @Email, @PasswordHash, @Country, @TimeZone, NULL, 'Admin';
END
GO

-- [Reports: my activity] statistics for one member, in 5 result sets:
-- 1 summary, 2 last 6 months, 3 skills taught, 4 skills learned, 5 ratings received
CREATE OR ALTER PROCEDURE sp_ReportMember @UserID INT AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        (SELECT COUNT(*) FROM Exchange_Request WHERE RequesterID = @UserID AND Status = 'Completed') AS Learned,
        (SELECT COUNT(*) FROM Exchange_Request WHERE ReceiverID = @UserID AND Status = 'Completed') AS Taught,
        (SELECT ISNULL(SUM(Amount), 0) FROM Credit_Transaction WHERE UserID = @UserID AND TransactionType = 'Credit') AS Earned,
        (SELECT ISNULL(SUM(Amount), 0) FROM Credit_Transaction WHERE UserID = @UserID AND TransactionType = 'Debit') AS Spent,
        (SELECT CAST(ISNULL(SUM(DATEDIFF(MINUTE, SelectedStartDateTime, SelectedEndDateTime)), 0) / 60.0 AS DECIMAL(9,1)) FROM Exchange_Request WHERE RequesterID = @UserID AND Status = 'Completed') AS HoursLearned,
        (SELECT CAST(ISNULL(SUM(DATEDIFF(MINUTE, SelectedStartDateTime, SelectedEndDateTime)), 0) / 60.0 AS DECIMAL(9,1)) FROM Exchange_Request WHERE ReceiverID = @UserID AND Status = 'Completed') AS HoursTaught,
        (SELECT CAST(AVG(CAST(Rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) FROM Review WHERE RevieweeID = @UserID) AS AvgRating,
        (SELECT COUNT(*) FROM Review WHERE RevieweeID = @UserID) AS Reviews,
        (SELECT COUNT(*) FROM Exchange_Request WHERE ReceiverID = @UserID) AS Received,
        (SELECT COUNT(*) FROM Exchange_Request WHERE ReceiverID = @UserID AND Status IN ('Accepted', 'Completed')) AS Accepted,
        (SELECT COUNT(*) FROM Exchange_Request WHERE ReceiverID = @UserID AND Status = 'Declined') AS Declined,
        (SELECT COUNT(*) FROM Exchange_Request WHERE @UserID IN (RequesterID, ReceiverID) AND Status = 'Accepted' AND SelectedStartDateTime > SYSUTCDATETIME()) AS Upcoming;

    WITH m AS (SELECT DATEFROMPARTS(YEAR(d), MONTH(d), 1) AS M FROM (SELECT DATEADD(MONTH, -n, SYSUTCDATETIME()) AS d FROM (VALUES (0),(1),(2),(3),(4),(5)) v(n)) x)
    SELECT CONVERT(CHAR(7), m.M, 126) AS Month,
        (SELECT COUNT(*) FROM Exchange_Request r WHERE r.RequesterID = @UserID AND r.Status = 'Completed' AND r.SelectedStartDateTime >= m.M AND r.SelectedStartDateTime < DATEADD(MONTH, 1, m.M)) AS Learned,
        (SELECT COUNT(*) FROM Exchange_Request r WHERE r.ReceiverID = @UserID AND r.Status = 'Completed' AND r.SelectedStartDateTime >= m.M AND r.SelectedStartDateTime < DATEADD(MONTH, 1, m.M)) AS Taught,
        (SELECT ISNULL(SUM(t.Amount), 0) FROM Credit_Transaction t WHERE t.UserID = @UserID AND t.TransactionType = 'Credit' AND t.TransactionDate >= m.M AND t.TransactionDate < DATEADD(MONTH, 1, m.M)) AS Earned,
        (SELECT ISNULL(SUM(t.Amount), 0) FROM Credit_Transaction t WHERE t.UserID = @UserID AND t.TransactionType = 'Debit' AND t.TransactionDate >= m.M AND t.TransactionDate < DATEADD(MONTH, 1, m.M)) AS Spent
    FROM m ORDER BY m.M;

    SELECT us.SkillID, COUNT(*) AS Sessions, SUM(r.Credits) AS Credits, CAST(AVG(CAST(v.Rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) AS AvgRating
    FROM Exchange_Request r JOIN User_Skill us ON us.UserSkillID = r.UserSkillID
    LEFT JOIN Exchange_Session s ON s.RequestID = r.RequestID
    LEFT JOIN Review v ON v.SessionID = s.SessionID AND v.RevieweeID = @UserID
    WHERE r.ReceiverID = @UserID AND r.Status = 'Completed'
    GROUP BY us.SkillID ORDER BY Sessions DESC, Credits DESC, us.SkillID;

    SELECT us.SkillID, COUNT(*) AS Sessions, SUM(r.Credits) AS Credits, CAST(NULL AS DECIMAL(4,2)) AS AvgRating
    FROM Exchange_Request r JOIN User_Skill us ON us.UserSkillID = r.UserSkillID
    WHERE r.RequesterID = @UserID AND r.Status = 'Completed'
    GROUP BY us.SkillID ORDER BY Sessions DESC, Credits DESC, us.SkillID;

    SELECT Rating, COUNT(*) AS Total FROM Review WHERE RevieweeID = @UserID GROUP BY Rating ORDER BY Rating DESC;
END
GO

-- [Reports: platform] managerial statistics for admins, in 9 result sets:
-- 1 summary, 2 last 12 months, 3 categories, 4 top skills, 5 top teachers, 6 requests by status,
-- 7 members by country, 8 credit flow by transaction type, 9 skills wanted more than they are offered
CREATE OR ALTER PROCEDURE sp_ReportAdmin @AdminID INT AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM [User] WHERE UserID = @AdminID AND [Role] = 'Admin') THROW 50090, 'admins_only', 1;
    DECLARE @answered INT = (SELECT COUNT(*) FROM Exchange_Request WHERE Status IN ('Accepted', 'Completed', 'Declined'));

    SELECT
        (SELECT COUNT(*) FROM [User]) AS Members,
        (SELECT COUNT(*) FROM [User] WHERE [Role] = 'Admin') AS Admins,
        (SELECT COUNT(*) FROM (SELECT RequesterID AS u FROM Exchange_Request WHERE Status = 'Completed' AND SelectedStartDateTime >= DATEADD(DAY, -90, SYSUTCDATETIME())
                               UNION SELECT ReceiverID FROM Exchange_Request WHERE Status = 'Completed' AND SelectedStartDateTime >= DATEADD(DAY, -90, SYSUTCDATETIME())) a) AS Active,
        (SELECT COUNT(*) FROM Exchange_Request) AS Requests,
        (SELECT COUNT(*) FROM Exchange_Request WHERE Status = 'Completed') AS Completed,
        (SELECT ISNULL(SUM(Amount), 0) FROM Credit_Transaction WHERE TransactionType = 'Debit') AS Transferred,
        (SELECT ISNULL(SUM(CreditBalance), 0) FROM [User]) AS Circulation,
        (SELECT CAST(AVG(CAST(Rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) FROM Review) AS AvgRating,
        (SELECT COUNT(*) FROM Review) AS Reviews,
        CASE WHEN @answered = 0 THEN NULL ELSE CAST(100.0 * (SELECT COUNT(*) FROM Exchange_Request WHERE Status IN ('Accepted', 'Completed')) / @answered AS DECIMAL(5,1)) END AS AcceptRate;

    WITH m AS (SELECT DATEFROMPARTS(YEAR(d), MONTH(d), 1) AS M FROM (SELECT DATEADD(MONTH, -n, SYSUTCDATETIME()) AS d FROM (VALUES (0),(1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11)) v(n)) x)
    SELECT CONVERT(CHAR(7), m.M, 126) AS Month,
        (SELECT COUNT(*) FROM Credit_Transaction t WHERE t.TransactionType = 'Bonus' AND t.TransactionDate >= m.M AND t.TransactionDate < DATEADD(MONTH, 1, m.M)) AS Joined,
        (SELECT COUNT(*) FROM Exchange_Request r WHERE r.CreatedAt >= m.M AND r.CreatedAt < DATEADD(MONTH, 1, m.M)) AS Requests,
        (SELECT COUNT(*) FROM Exchange_Request r WHERE r.Status = 'Completed' AND r.SelectedStartDateTime >= m.M AND r.SelectedStartDateTime < DATEADD(MONTH, 1, m.M)) AS Completed,
        (SELECT ISNULL(SUM(t.Amount), 0) FROM Credit_Transaction t WHERE t.TransactionType = 'Debit' AND t.TransactionDate >= m.M AND t.TransactionDate < DATEADD(MONTH, 1, m.M)) AS Credits
    FROM m ORDER BY m.M;

    SELECT c.CategoryID,
        (SELECT COUNT(DISTINCT us.UserID) FROM User_Skill us JOIN Skill k ON k.SkillID = us.SkillID WHERE k.CategoryID = c.CategoryID) AS Teachers,
        (SELECT COUNT(*) FROM User_Skill us JOIN Skill k ON k.SkillID = us.SkillID WHERE k.CategoryID = c.CategoryID) AS Offers,
        (SELECT CAST(AVG(CAST(us.RequiredCredits AS DECIMAL(6,2))) AS DECIMAL(6,2)) FROM User_Skill us JOIN Skill k ON k.SkillID = us.SkillID WHERE k.CategoryID = c.CategoryID) AS AvgPrice,
        (SELECT COUNT(*) FROM Exchange_Request r JOIN User_Skill us ON us.UserSkillID = r.UserSkillID JOIN Skill k ON k.SkillID = us.SkillID WHERE k.CategoryID = c.CategoryID AND r.Status = 'Completed') AS Sessions,
        (SELECT ISNULL(SUM(r.Credits), 0) FROM Exchange_Request r JOIN User_Skill us ON us.UserSkillID = r.UserSkillID JOIN Skill k ON k.SkillID = us.SkillID WHERE k.CategoryID = c.CategoryID AND r.Status = 'Completed') AS Credits,
        (SELECT CAST(AVG(CAST(v.Rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) FROM Review v JOIN Exchange_Session s ON s.SessionID = v.SessionID JOIN Exchange_Request r ON r.RequestID = s.RequestID
            JOIN User_Skill us ON us.UserSkillID = r.UserSkillID JOIN Skill k ON k.SkillID = us.SkillID WHERE k.CategoryID = c.CategoryID AND v.RevieweeID = r.ReceiverID) AS AvgRating
    FROM Skill_Category c ORDER BY Sessions DESC, Credits DESC, c.CategoryID;

    SELECT TOP 10 k.SkillID,
        (SELECT COUNT(DISTINCT us.UserID) FROM User_Skill us WHERE us.SkillID = k.SkillID) AS Teachers,
        (SELECT COUNT(*) FROM Wanted_Skill w WHERE w.SkillID = k.SkillID) AS Wanted,
        (SELECT COUNT(*) FROM Exchange_Request r JOIN User_Skill us ON us.UserSkillID = r.UserSkillID WHERE us.SkillID = k.SkillID AND r.Status = 'Completed') AS Sessions,
        (SELECT ISNULL(SUM(r.Credits), 0) FROM Exchange_Request r JOIN User_Skill us ON us.UserSkillID = r.UserSkillID WHERE us.SkillID = k.SkillID AND r.Status = 'Completed') AS Credits,
        (SELECT CAST(AVG(CAST(us.RequiredCredits AS DECIMAL(6,2))) AS DECIMAL(6,2)) FROM User_Skill us WHERE us.SkillID = k.SkillID) AS AvgPrice,
        (SELECT CAST(AVG(CAST(v.Rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) FROM Review v JOIN Exchange_Session s ON s.SessionID = v.SessionID JOIN Exchange_Request r ON r.RequestID = s.RequestID
            JOIN User_Skill us ON us.UserSkillID = r.UserSkillID WHERE us.SkillID = k.SkillID AND v.RevieweeID = r.ReceiverID) AS AvgRating
    FROM Skill k ORDER BY Sessions DESC, Credits DESC, k.SkillID;

    SELECT TOP 10 r.ReceiverID AS UserID, COUNT(*) AS Sessions, SUM(r.Credits) AS Credits,
        (SELECT CAST(AVG(CAST(v.Rating AS DECIMAL(4,2))) AS DECIMAL(4,2)) FROM Review v WHERE v.RevieweeID = r.ReceiverID) AS AvgRating,
        (SELECT COUNT(*) FROM Review v WHERE v.RevieweeID = r.ReceiverID) AS Reviews
    FROM Exchange_Request r WHERE r.Status = 'Completed'
    GROUP BY r.ReceiverID ORDER BY Sessions DESC, Credits DESC, r.ReceiverID;

    SELECT Status, COUNT(*) AS Total FROM Exchange_Request GROUP BY Status ORDER BY Total DESC, Status;

    SELECT ISNULL(Country, N'—') AS Country, COUNT(*) AS Members, SUM(CreditBalance) AS Credits
    FROM [User] GROUP BY Country ORDER BY Members DESC, Country;

    SELECT TransactionType, COUNT(*) AS [Rows], SUM(Amount) AS Credits
    FROM Credit_Transaction GROUP BY TransactionType ORDER BY Credits DESC, TransactionType;

    SELECT TOP 8 k.SkillID, w.Wanted, ISNULL(o.Teachers, 0) AS Teachers
    FROM Skill k
    JOIN (SELECT SkillID, COUNT(*) AS Wanted FROM Wanted_Skill GROUP BY SkillID) w ON w.SkillID = k.SkillID
    LEFT JOIN (SELECT SkillID, COUNT(DISTINCT UserID) AS Teachers FROM User_Skill GROUP BY SkillID) o ON o.SkillID = k.SkillID
    WHERE w.Wanted > ISNULL(o.Teachers, 0)
    ORDER BY w.Wanted - ISNULL(o.Teachers, 0) DESC, w.Wanted DESC, k.SkillID;
END
GO
