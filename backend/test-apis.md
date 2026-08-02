# API Documentation & Test Guide

This document lists all the backend APIs for TaskOwn, detailing the HTTP methods, headers, request bodies, response payloads, and sample `curl` commands to present and test each API.

## Base URL
All API requests are sent to:
`http://localhost:3000`

---

## Table of Contents
1. [User Authentication APIs](#1-user-authentication-apis)
   - [Register User](#register-user)
   - [Login User](#login-user)
   - [Logout User](#logout-user)
   - [Get User Profile](#get-user-profile)
2. [Task Management APIs](#2-task-management-apis)
   - [Create Task](#create-task)
   - [Get Today's Tasks](#get-todays-tasks)
   - [Update Master Task](#update-master-task)
   - [Archive Master Task](#archive-master-task)
   - [Restore Master Task](#restore-master-task)
   - [Soft Delete Master Task](#soft-delete-master-task)
   - [Permanent Delete Master Task](#permanent-delete-master-task)
   - [Get Dashboard Statistics](#get-dashboard-statistics)

---

## 1. User Authentication APIs

### Register User
* **Endpoint**: `POST /api/users/register`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
```json
{
  "username": "johndoe",
  "email": "johndoe@example.com",
  "password": "password123"
}
```
* **Success Response (201 Created)**:
```json
{
  "_id": "6a6a5a7773a1abd50d01480b",
  "username": "johndoe",
  "email": "johndoe@example.com",
  "isAdmin": false,
  "token": "eyJhbGciOiJIUzI1..."
}
```
* **Test Command (curl)**:
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"johndoe\", \"email\": \"johndoe@example.com\", \"password\": \"password123\"}"
```

### Login User
* **Endpoint**: `POST /api/users/login`
* **Headers**: `Content-Type: application/json`
* **Request Body**:
```json
{
  "email": "johndoe@example.com",
  "password": "password123"
}
```
* **Success Response (200 OK)**:
```json
{
  "_id": "6a6a5a7773a1abd50d01480b",
  "username": "johndoe",
  "email": "johndoe@example.com",
  "isAdmin": false,
  "token": "eyJhbGciOiJIUzI1..."
}
```
* **Test Command (curl)**:
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"johndoe@example.com\", \"password\": \"password123\"}"
```

### Logout User
* **Endpoint**: `POST /api/users/logout`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "message": "Logged out successfully"
}
```
* **Test Command (curl)**:
```bash
curl -X POST http://localhost:3000/api/users/logout \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get User Profile
* **Endpoint**: `GET /api/users/profile`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "_id": "6a6a5a7773a1abd50d01480b",
  "username": "johndoe",
  "email": "johndoe@example.com",
  "isAdmin": false
}
```
* **Test Command (curl)**:
```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 2. Task Management APIs

### Create Task
* **Endpoint**: `POST /api/tasks`
* **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer <TOKEN>`
* **Request Body (Daily Task)**:
```json
{
  "title": "Gym Workout",
  "description": "Daily morning run and cardio",
  "type": "daily"
}
```
* **Request Body (Special Task)**:
```json
{
  "title": "Doctor Appointment",
  "description": "General checkup with clinic",
  "type": "special",
  "specialDate": "2026-07-30T10:00:00.000Z"
}
```
* **Success Response (201 Created)**:
```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "title": "Gym Workout",
    "description": "Daily morning run and cardio",
    "type": "daily",
    "lastGeneratedDate": null,
    "isActive": true,
    "isArchived": false,
    "deletedAt": null,
    "user": "6a6a5a7773a1abd50d01480b",
    "_id": "6a6a5a7773a1abd50d01480c",
    "createdAt": "2026-07-30T01:25:00.000Z",
    "updatedAt": "2026-07-30T01:25:00.000Z"
  }
}
```
* **Test Command (curl)**:
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"title\": \"Gym Workout\", \"description\": \"Daily morning run\", \"type\": \"daily\"}"
```

### Get Today's Tasks
* **Endpoint**: `GET /api/tasks/today`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Note**: Calling this endpoint automatically triggers generation of daily task instances and special task instances scheduled for today.
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "count": 1,
  "tasks": [
    {
      "_id": "6a6a5a7a91813b14f9fce2f2",
      "task": {
        "_id": "6a6a5a7773a1abd50d01480c",
        "title": "Gym Workout",
        "description": "Daily morning run and cardio",
        "type": "daily",
        "lastGeneratedDate": "2026-07-30T00:00:00.000Z",
        "isActive": true,
        "isArchived": false,
        "user": "6a6a5a7773a1abd50d01480b"
      },
      "taskDate": "2026-07-30T00:00:00.000Z",
      "user": "6a6a5a7773a1abd50d01480b",
      "status": "pending",
      "createdAt": "2026-07-30T01:25:30.000Z",
      "updatedAt": "2026-07-30T01:25:30.000Z"
    }
  ]
}
```
* **Test Command (curl)**:
```bash
curl -X GET http://localhost:3000/api/tasks/today \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Complete Task Instance
* **Endpoint**: `PATCH /api/tasks/complete/:taskInstanceId`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Task completed"
}
```
* **Test Command (curl)**:
```bash
curl -X PATCH http://localhost:3000/api/tasks/complete/YOUR_TASK_INSTANCE_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Update Master Task
* **Endpoint**: `PUT /api/tasks/:masterTaskId`
* **Headers**:
  - `Content-Type: application/json`
  - `Authorization: Bearer <TOKEN>`
* **Request Body**:
```json
{
  "title": "Gym Workout (Heavy Lifting)",
  "description": "Include barbell squats and bench press"
}
```
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Task updated",
  "task": {
    "_id": "6a6a5a7773a1abd50d01480c",
    "title": "Gym Workout (Heavy Lifting)",
    "description": "Include barbell squats and bench press",
    "type": "daily"
  }
}
```
* **Test Command (curl)**:
```bash
curl -X PUT http://localhost:3000/api/tasks/YOUR_MASTER_TASK_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d "{\"title\": \"Gym Workout (Heavy Lifting)\", \"description\": \"Squats and bench press\"}"
```

### Archive Master Task
* **Endpoint**: `PATCH /api/tasks/archive/:masterTaskId`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Task archived"
}
```
* **Test Command (curl)**:
```bash
curl -X PATCH http://localhost:3000/api/tasks/archive/YOUR_MASTER_TASK_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Restore Master Task
* **Endpoint**: `PATCH /api/tasks/restore/:masterTaskId`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Task restored"
}
```
* **Test Command (curl)**:
```bash
curl -X PATCH http://localhost:3000/api/tasks/restore/YOUR_MASTER_TASK_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Soft Delete Master Task
* **Endpoint**: `PATCH /api/tasks/soft-delete/:masterTaskId`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Task deleted"
}
```
* **Test Command (curl)**:
```bash
curl -X PATCH http://localhost:3000/api/tasks/soft-delete/YOUR_MASTER_TASK_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Permanent Delete Master Task
* **Endpoint**: `DELETE /api/tasks/permanent/:masterTaskId`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "message": "Task permanently deleted"
}
```
* **Test Command (curl)**:
```bash
curl -X DELETE http://localhost:3000/api/tasks/permanent/YOUR_MASTER_TASK_ID \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Dashboard Statistics
* **Endpoint**: `GET /api/tasks/dashboard`
* **Headers**: `Authorization: Bearer <TOKEN>`
* **Success Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "total": 1,
    "pending": 0,
    "completed": 1
  }
}
```
* **Test Command (curl)**:
```bash
curl -X GET http://localhost:3000/api/tasks/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
