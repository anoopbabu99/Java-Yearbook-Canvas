# Yearbook Page Builder Lite

The application requires a MySQL database. 
db.env file exists in the root directory and db connection details are configurable in here.

# How to run

## With script: 

- Open a bash terminal in the root directory and run: ./start-all.sh

## Without script:

- Open 3 seperate bash terminals 

### How to run the backend (terminal 1):
cd backend
javac -cp "lib/mysql-connector-j-9.5.0.jar" -d out $(find src -name "*.java")
java -cp "out;lib/mysql-connector-j-9.5.0.jar" Main

### How to run the frontend (terminal 2):
cd frontend
npx tsc
javac server/FrontendServer.java
java server/FrontendServer

### How to create the MySQL database (terminal 3):
mysql -u "$DB_USER" -p < db/schema.sql
"$DB_PASSWORD" (you will be prompted to enter your password)

### How to import the MySQL database (terminal 3):
mysql -u "$DB_USER" -p < db/seed.sql
"$DB_PASSWORD" (you will be prompted to enter your password)

When the terminal says `Frontend Server running on http://localhost:3000` it means we can access the site.

## Note:
The bash (start-all.sh) script implements a logic check using a hidden file (`.seed_ran`). It executes the seed.sql script only on the first run to prevent duplicate data entry.

# Tools & Frameworks Used
**Backend Languages:** Java (Standard JDK Library)
**Frontend Languages:**: TypeScript (compiled to JavaScript), HTML5, CSS3. 
**Server:**: com.sun.net.httpserver.HttpServer used for both the API backend and serving frontend static assets.
**Database:** MySQL.
**Build Tools:** javac (Java Compiler), npx tsc (TypeScript Compiler), Bash scripting.
**Libraries:** `mysql-connector-j-9.5.0.jar` (JDBC Driver).

## Architecture Notes
- A key design choice in this project is the use of Java for the frontend server (FrontendServer.java). Although the frontend logic is written in TypeScript, HTML, and CSS, the files are served to the browser using a custom Java implementation of HttpServer. This removes the need for Node.js/Express for file serving, keeping the server technology (**Java Httpserver**) consistent across the stack for both backend and frontend.

## Assumptions and shortcuts
- It is assumed that the (x,y) coordinate is the top left coordinate of the textbox or photo. The width and height are the dimensions. 
- One key feature is how fitting the text in the text box dimensions works. It searches the max text font such that it doesnt overflow the dimensions!
- This project is actually a single page application. The create and view are on the same page but main.ts makes it seem multipage by changing the url. When the tabs are switched between create and view html elements are hidden/displayed. This makes the application more seemless! No need to trigger backend when swapping tabs, or reload/load a new page.

## Future Improvements

1. Redo/Undo feature
2. While viewing a previously created page add options to: Delete Page or Edit Page
3. IDEAL BEHAVIOR: Get rid of the UI asking for (x,y,w,h) and keep add textbox or add image and position it with the mouse (drag and drop). After mouse is released calculate the values of (x,y,w,h) and auto add element. However, manually adding the number dimensions makes it way more accurate than a human using a mouse, but calculating coordinates will be annoying!
4. Rich Text Formatting: currently provides only 1 font!
5. Templates for the page

and much much more...

## Time Spent: 
3 hours 