CREATE DATABASE CollegeDb;
GO
USE CollegeDb;
GO

CREATE TABLE Users (
    Id            INT IDENTITY(1,1) PRIMARY KEY,
    Name          NVARCHAR(100)  NOT NULL,
    DOB           DATE           NOT NULL,
    Designation   NVARCHAR(20)   NOT NULL CHECK (Designation IN ('Teacher','Student')),
    Email         NVARCHAR(150)  NOT NULL UNIQUE,
    PasswordHash  NVARCHAR(200)  NOT NULL
);

CREATE TABLE Courses (
    Id           INT IDENTITY(1,1) PRIMARY KEY,
    Title        NVARCHAR(100) NOT NULL,
    Description  NVARCHAR(500) NULL,
    Credits      INT NOT NULL CHECK (Credits BETWEEN 1 AND 10)
);

INSERT INTO Courses (Title, Description, Credits) VALUES
('Mathematics','Algebra and calculus',4),
('Physics','Mechanics and optics',3);