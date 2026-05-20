const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');

async function seed() {
    const client = new MongoClient('mongodb://localhost:27017');
    await client.connect();
    const db = client.db('cinevillage');
    
    const hash = await bcrypt.hash('adminportal123', 10);
    await db.collection('users').insertOne({
        name: 'Admin',
        email: 'admin@cinevillage.com',
        passwordHash: hash,
        role: 'admin'
    });
    
    console.log('Admin user created!');
    console.log('Email: admin@cinevillage.com');
    console.log('Password: adminportal123');
    await client.close();
}

seed();