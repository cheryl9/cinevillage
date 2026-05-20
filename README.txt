Name: Seow Shi Hui, Cheryl
Student Number: A0300911X

SETUP & INSTALLATION:

1. Install Dependencies
  
  cd server
  npm install
  
  cd client
  npm install

2. Configure Environment

  cd server
  Create .env file with:
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/cinevillage
    SESSION_SECRET=your-secret-key
    CLIENT_URL=http://localhost:3001

3. Seed Database 

  cd server
  node seed.js

4. Start Backend

  cd server
  node app.js

5. Start Frontend (in another terminal)

  cd client
  npm run dev

The system will be available at:
  • Admin Portal: http://localhost:3000
  • Customer App: http://localhost:3001


EXTRA FEATURES IMPLEMENTED:

Beyond the core requirements, I added:

1. AUTHENTICATION & SECURITY
    
    Password Reset Flow
     - Forgot password endpoint with email validation
     - Reset password page with confirmation
     
   Role-Based Access Control (RBAC)
     - Three roles: admin, cinema_manager, customer
     - Cinema managers can manage cinemas/halls
     - Unauthorized access returns 403 error
     - Applied to all cinema management routes

2. ADMIN PORTAL ENHANCEMENTS
   Pagination System
     - Consistent pagination UI across all lists
     - Respects all search/filter parameters
     - Applied to: Movies, Bookings, Cinemas, Screenings, Halls
   
   Dashboard Statistics
     - Real-time revenue calculation
     - Occupancy rates per cinema
     - Top performing movies
     - Daily booking trends