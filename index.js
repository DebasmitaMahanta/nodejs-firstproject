// const http = require("http")

// const server = http.createServer((req, res) => {
//     res.end("Noice");
// });

//  server.listen(5000, () => {
//     console.log("Sever is working")
//  })

// const http = require("http")

// const server = http.createServer((req, res) => {
//     if(req.url ==="/home") {
//         res.end("<h1> Home Page<h1>")
//     }
//      if(req.url ==="/about") {
//         res.end("<h1> About Page<h1>")
//     }
//      if(req.url ==="/contact") {
//         res.end("<h1> Contact Page<h1>")
//     } else {
//         res.end("<h1>Page Not Found</h1>")
//     }
// });

//  server.listen(5000, () => {
//     console.log("Sever is working")
//  })

import express from "express";
import path from "path";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

const app = express();


app.use(express.static(path.join(path.resolve(), "public")));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.set("view engine", "ejs");

/* -------------------- DATABASE -------------------- */
mongoose
  .connect("mongodb://localhost:27017/backend")
  .then(() => console.log("Database Connected"))
  .catch(err => console.log(err));
const messageSchema = new mongoose.Schema({
  name: String,
  email: String,
});

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});

const Message = mongoose.model("Message", messageSchema);
const User = mongoose.model("User", userSchema);


const isAuthenticated = (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return res.render("login");
  }

  try {
    const decoded = jwt.verify(token, "secretcode");
    console.log(decoded)
    req.user = decoded;
    next();
  } catch (error) {
    return res.render("login");
  }
};

app.get("/", isAuthenticated, (req, res) => {
  res.render("logout");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.post("/login", async (req, res) => {
  const { name, email } = req.body;

  const user = await User.create({ name, email });

  const token = jwt.sign({ _id: user._id }, "secretcode", {
    expiresIn: "1m",
  });

  res.cookie("token", token, {
    httpOnly: true,
    expires: new Date(Date.now() + 60 * 1000),
  });

  res.redirect("/");
});


app.get("/register", (req, res) => {
  res.render("register");
});
app.get("/logout", (req, res) => {
  res.cookie("token", "", { expires: new Date(0) });
  res.redirect("/login");
});

app.post("/register", async (req,res) => {
  const{ name, email, password} = req.body;
  let user = await User.findOne({email});

  if(user){
    return res.redirect("/login")
  }

  user = await User.create ({
    name,email,password
  })
})

app.get("/add", async (req, res) => {
  await Message.create({
    name: "Debasmita2",
    email: "sample1@gmail.com",
  });
  res.send("Nice");
});

app.post("/contact", async (req, res) => {
  const { name, email } = req.body;
  await Message.create({ name, email });
  res.redirect("/success");
});

app.get("/success", (req, res) => {
  res.send("Form Submitted Successfully ✅");
});


app.listen(5000, () => {
  console.log("Server is working on port 5000");
});
