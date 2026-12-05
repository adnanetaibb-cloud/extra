import bcrypt from "bcryptjs";
const hash = await bcrypt.hash("Admin123!", 10);
console.log(hash);