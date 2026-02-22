require("dotenv").config();
const express = require("express");
const connectDB = require("./db");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const Message = require("./models/messageModel");
const Result = require("./models/resultModel");
const messageRoutes = require("./routes/messageRoutes");
const resultRoutes = require("./routes/resultRoutes");

const app = express();
const server = createServer(app);
const io = new Server(server);

const port = process.env.PORT;

app.use(express.static("../frontend"));

connectDB();

app.use("/messages", messageRoutes);
app.use("/results", resultRoutes);

const scores = {};
const targetScore = 20;

io.on("connection", (socket) => {
  console.log(`A client with id ${socket.id} connected to the chat!`);
  //chat
  socket.on("chatMessage", async (msg) => {
    try {
      await Message.create({
        user: msg.user,
        message: msg.message,
        date: new Date(),
      });

      io.emit("newChatMessage", {
        user: msg.user,
        message: msg.message,
      });
    } catch (err) {
      console.error("Failed to save message", err.message);
    }
  });

  //Dice game
  socket.on("rollDice", async (data) => {
    const user = data.user;
    const randDice = Math.floor(Math.random() * 6) + 1;

    if (!scores[user]) scores[user] = 0;

    scores[user] += randDice;

    let result = null;
    if (scores[user] === targetScore) result = "win";
    else if (scores[user] > targetScore) result = "lose";

    io.emit("diceRolled", {
      user,
      value: randDice,
      total: scores[user],
      result,
    });

    if (result) {
      try {
        await Result.create({
          user,
          score: scores[user],
          won: result === "win",
          date: new Date(),
        });
        scores[user] = 0;
      } catch (err) {
        console.error("Failed to save result", err.message);
      }
    }
  });

  //New game
  socket.on("resetScore", (data) => {
    const user = data.user;

    scores[user] = 0;

    io.emit("diceRolled", {
      user,
      value: 0,
      total: scores[user],
      result: null,
    });
  });

  socket.on("disconnect", () => {
    console.log(`Client ${socket.id} disconnected!`);
  });
});

server.listen(port, () => {
  console.log(`Socket.IO server running at http://localhost:${port}/`);
});
