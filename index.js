const readline = require("node:readline/promises");
const fs = require("node:fs/promises");
const { todo } = require("node:test");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showWelcome() {
  console.log("Seja bem-vindo ao Banco Central\n");
}

function showMenu() {
  console.log("[E] Entrar");
  console.log("[C] Cadastrar");
  console.log("[S] Sair");
}

async function makeUsersFile() {
  try {
    await fs.readFile("./users.json", "utf-8");
  } catch (e) {
    if (e.code === "ENOENT") {
      await fs.writeFile("./users.json", []);
    } else {
      console.log(e.message);
    }
  }
}

async function showEntrar() {
  const user = await rl.question("Informe seu usuario: \n");
  const key = await rl.question("Informe sua senha: \n");

  return {
    action: "login",
    user,
    key,
  };
}

async function showCadastro() {
  console.log("Insira um usuario e uma senha:\n");

  const user = await rl.question("usuario: ");
  const key = await rl.question("senha: ");

  return {
    action: "cadastro",
    user,
    key,
  };
}

async function validateLogin(credentials) {
  const { user, key } = credentials;

  TODO;
}

async function loadUsers() {
  try {
    const users = await fs.readFile("./users.json", "utf-8");
    usersObj = JSON.parse(users);
    return usersObj;
  } catch (e) {
    console.log(e.message);
  }
}

async function createAccont(credentials) {
  const usersObj = await loadUsers();
}

async function checkAnswer() {
  while (true) {
    r = await rl.question("Aguardando resposta: \n");

    if (["e", "entrar"].includes(r.toLocaleLowerCase())) {
      return await showEntrar();
    } else if (["c", "Cadastrar"].includes(r.toLocaleLowerCase())) {
      return await showCadastro();
    } else if (["s", "sair"].includes(r.toLocaleLowerCase())) {
      console.log("O Banco Central agradeçe sua preferencia até mais!");
      return { action: "exit" };
    } else {
      console.log("\nRESPOSTA INVALIDA!\n");
      showMenu();
    }
  }
}

async function inicio() {
  const name = await rl.question("qual seu nome?: ");

  console.log(`\nOlá ${name}`);

  showWelcome();
  showMenu();

  makeUsersFile();

  const answer = await checkAnswer();

  switch (answer.action) {
    case "login":
      await validateLogin(answer);
      break;

    case "cadastro":
      await createAccont(answer);
      break;

    case "exit":
      break;
  }

  rl.close();
}

inicio();

// bla
