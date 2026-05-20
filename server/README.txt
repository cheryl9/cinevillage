Name: Seow Shi Hui, Cheryl
Student Number: A0300911X

DATABASE SETUP & DEPLOYMENT:

INSTALLATION STEPS:

1. Install Dependencies:
   $ npm install

2. Seed Database with Admin User:
   $ node seed.js
   
   This creates:
   - Admin User Account
   - Email: admin@cinevillage.com
   - Password: adminportal123

3. Start the Server:
   $ node app.js
   
   Server will run on: http://localhost:3000

4. Access the Application:
   - Open browser and go to: http://localhost:3000
   - You will be redirected to: http://localhost:3000/login
   - Login with:
     Email: admin@cinevillage.com
     Password: adminportal123


DATABASE DETAILS:
Database Name: cinevillage

Collections:
1. users
   - _id (ObjectId)
   - name (String)
   - email (String) - unique
   - passwordHash (String) - bcrypt hashed
   - role (String) - 'admin'

2. cinemas
   - _id (ObjectId)
   - name (String)
   - location (String)
   - createdAt (Date)

3. halls
   - _id (ObjectId)
   - cinemaId (ObjectId) - reference to cinema
   - name (String)
   - rows (Number)
   - columns (Number)
   - capacity (Number)
   - status (String) - 'Active', 'Under Maintenance' or 'Closed'
   - seatMap (Array) - 2D array of seat types
   - rowTypes (Array) - seat type per row
   - createdAt (Date)

4. movies
   - _id (ObjectId)
   - title (String)
   - duration (Number) - in minutes
   - genre (String)
   - language (String)
   - releaseDate (Date)
   - rating (String) - G, PG, PG13, NC16, M18, R21
   - description (String)
   - posterURL (String)
   - isActive (Boolean)
   - createdAt (Date)

5. screenings
   - _id (ObjectId)
   - movieId (ObjectId) - reference to movie
   - hallId (ObjectId) - reference to hall
   - startTime (Date)
   - endTime (Date) - calculated from duration
   - status (String) - 'Scheduled', 'Completed', 'Cancelled'
   - createdAt (Date)


EXTRA FEATURES:
1. CSRF Protection
   - CSRF tokens on all forms
   - Server-side token validation
   - Read-only token fields (client-side protection)
   - Confirmation dialogs for delete operations

2. Advanced Seating System
   - Custom seat maps with blocked seats
   - Multiple seat types per hall
   - Capacity calculation excluding blocked seats
   - Visual seat grid editor

3. Comprehensive Validation
   - Field-level validation (required, type, range)
   - Business logic validation (duplicates, constraints)
   - User-friendly error messages

3. Cinemas & Halls System
   - Halls are categorised within cinemas 
   - Each branch of cinemas has 0-many halls
   - When a cinema is deleted, halls within it are deleted
   - When a cinema is clsoed, halls within it are also closed

4. Search & Filter
   - Movies: by title, genre, language, rating
   - Screenings: by movie, status, cinema, date range
   - Halls: by name, status

6. Security Enhancements
   - Input validation on all fields
   - Password hashing with bcrypt
   - Authorization middleware
   - Prevent DOM modification
   - Session validation
   - CSRF token protection