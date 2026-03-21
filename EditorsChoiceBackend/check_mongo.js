const { MongoClient } = require('mongodb');

async function run() {
  const uri = "mongodb://localhost:27017";
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db('editorschoice');
    const users = db.collection('user');
    const admin = await users.findOne({ email: "admin@editorschoice.com" });
    
    if (admin) {
        console.log("Admin exists:", admin);
    } else {
        console.log("Admin NOT FOUND in MongoDB.");
    }
  } finally {
    await client.close();
  }
}

run().catch(console.dir);
