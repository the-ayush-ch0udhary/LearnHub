# SparkByte Frontend

This folder contains the frontend part of the SparkByte project.  
The frontend is responsible for the user interface and interacts with the backend API to handle authentication, lectures, and documents.

The application is built using React and styled with Tailwind CSS. It is designed to run locally during development and can be connected to the backend server through environment configuration.

## Technologies Used

React with Create React App  
JavaScript  
Tailwind CSS  
Yarn as the package manager  

## Folder Structure

The public folder contains the main HTML file used by React.  
The src folder contains all application logic and UI code.

Inside src:
Components contains reusable UI components.  
Pages contains different pages of the application.  
Hooks contains custom React hooks.  
Lib contains helper utilities and shared logic.  
App.js is the main application component.  
index.js is the entry point for React rendering.

## Environment Configuration

The frontend uses environment variables to know where the backend server is running.

Create a file named `.env` inside the frontend folder using the example below.

REACT_APP_API_URL=http://localhost:8000

This URL should point to the backend FastAPI server.

Do not commit the actual `.env` file to GitHub. Only the `.env.example` file should be committed.

## How to Run the Frontend Locally

Open a terminal and move into the frontend directory.

Install all required dependencies using yarn.

yarn install

After installation, start the development server.

yarn start

Once started, the application will be available at:

http://localhost:3000

Any changes made to the code will automatically reload the page during development.

## Notes

This frontend is intended to work together with the SparkByte backend.  
The backend must be running for full functionality.  
No sensitive information is stored in the repository.

## Author

This frontend was developed as part of a full stack project using React for the client side and FastAPI for the backend.
