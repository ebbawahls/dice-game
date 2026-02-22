const socket = io();

const formUser = document.querySelector("#formUser");
const inputUser = document.querySelector("#inputUser");
const messages = document.querySelector("#messages");
const formMessage = document.querySelector("#formMessage");
const inputMessage = document.querySelector("#inputMessage");
const userContainer = document.querySelector("#userContainer");
const rollBtn = document.querySelector("#rollBtn");
const resetBtn = document.querySelector("#resetBtn");
const diceImg = document.querySelector(".diceImg");
const playerDisplay = document.getElementById("player");

let myUser;

formUser.addEventListener("submit", function (e) {
  e.preventDefault();
  myUser = inputUser.value;
  userContainer.innerHTML = "<h2>We welcome you " + myUser + "!</h2>";
  document.getElementById("user").style.display = "none";
  document.getElementById("message").style.display = "block";
});

formMessage.addEventListener("submit", function (e) {
  e.preventDefault();
  console.log();
  if (inputMessage.value) {
    socket.emit("chatMessage", { user: myUser, message: inputMessage.value });
    inputMessage.value = "";
  }
});

socket.on("newChatMessage", function (msg) {
  let item = document.createElement("li");
  item.textContent = msg.user + ": " + msg.message;
  messages.appendChild(item);
});

rollBtn.addEventListener("click", () => {
  if (!myUser) {
    alert("No, would you be so kind as to insert your name before you play!");
    return;
  }
  socket.emit("rollDice", { user: myUser });
});

resetBtn.addEventListener("click", () => {
  if (!myUser) return alert("Don't forget the name!");

  socket.emit("resetScore", { user: myUser });
});

socket.on("diceRolled", (data) => {
  const { user, value, total, result } = data;

  playerDisplay.textContent = `${user} got ${value}, Total: ${total}`;

  diceImg.classList.add("rolling");

  setTimeout(() => {
    diceImg.setAttribute("src", `/assets/dice${value}.svg`);
    diceImg.classList.remove("rolling");
  }, 400);

  if (result === "win") alert(`${user} won`);
  else if (result === "lose") alert(`${user} wähwäh lost`);
});
