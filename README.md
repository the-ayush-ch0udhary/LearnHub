# SparkByte

SparkByte is a full stack web application built as a learning and development project.  
The project focuses on user authentication, lecture management, and document handling using a modern web stack.

The application is divided into two main parts: a backend built with FastAPI and a frontend built with React. Both parts are designed to run locally during development.

## Project Overview

The backend handles authentication, database operations, and API endpoints.  
The frontend provides the user interface and communicates with the backend through REST APIs.

The project is structured to be simple, readable, and easy to extend.

## Tech Stack

Backend  
Python  
FastAPI  
MongoDB Atlas  
JWT based authentication  

Frontend  
React  
JavaScript  
Tailwind CSS  

Tools  
Git and GitHub  
Yarn  
Uvicorn  

## Project Structure

The repository is organized into two main folders.

backend  
Contains the FastAPI server, database logic, and API routes.

frontend  
Contains the React application, UI components, and client side logic.

Each part has its own README file with setup instructions.

## Backend Setup

Navigate to the backend folder.

Create a virtual environment and activate it.

Install dependencies using the requirements file.

Create a `.env` file using the provided `.env.example` and add your MongoDB connection string and JWT secret.

Run the backend server using Uvicorn.

The backend runs on port 8000 by default.

## Frontend Setup

Navigate to the frontend folder.

Install dependencies using Yarn.

Create a `.env` file using the provided `.env.example` and set the backend API URL.

Start the development server.

The frontend runs on port 3000 by default.

## Environment Variables

Sensitive configuration values are not committed to the repository.

Example environment files are provided to show the required variables without exposing secrets.

## Notes

This project is intended for learning and demonstration purposes.  
It is designed to run locally and is not deployed to a production environment.  
All code in this repository is structured to be readable and explainable.

## Author

Developed as a full stack project using FastAPI for the backend and React for the frontend.
