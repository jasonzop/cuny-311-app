import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password || password.length < 12) {
  throw new Error("Provide an administrator password containing at least 12 characters.");
}

console.log(await bcrypt.hash(password, 12));
