#!/bin/bash

# just to be safe kill running java files:
taskkill //F //IM java.exe


# Load database credentials
if [ -f "./db.env" ]; then
    export $(grep -v '^#' ./db.env | xargs)
else
    echo "Error: db.env file not found!"
    exit 1
fi

echo "Starting MySQL..."
sleep 2

# Run schema
echo "Running schema.sql (schema)..."
mysql -u "$DB_USER" -p"$DB_PASSWORD" < db/schema.sql


# Run seed only once
SEED_FLAG=".seed_ran"
if [ ! -f "$SEED_FLAG" ]; then
    echo "Running seed.sql (sample data)..."
    mysql -u "$DB_USER" -p"$DB_PASSWORD" < db/seed.sql
    touch "$SEED_FLAG"
else
    echo "Seed already ran, skipping."
fi


# Backend

echo "Starting BACKEND..."
(
    cd backend
    javac -cp "lib/mysql-connector-j-9.5.0.jar" -d out $(find src -name "*.java")
    java -cp "out;lib/mysql-connector-j-9.5.0.jar" Main
) &


# Frontend

echo "Starting FRONTEND..."
(
    cd frontend
    npx tsc
    javac server/FrontendServer.java
    java server/FrontendServer
) &

echo "All systems running!"
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8080"

# Keep script alive so servers stay running
wait




