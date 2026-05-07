const mongoose = require('mongoose');
const User = require('./models/User');

const checkUsers = async () => {
  try {
    await mongoose.connect('mongodb+srv://premkumar89737_db_user:db_1234@cluster0.g6f3603.mongodb.net/?appName=Cluster0');
    const users = await User.find({});
    console.log('Users in DB:', users.map(u => ({ username: u.username, email: u.email })));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

checkUsers();
