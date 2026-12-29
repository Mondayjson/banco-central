const readline = require("node:readline/promises");
const fs = require("node:fs/promises");
const { randomUUID } = require("node:crypto");
const crypto = require("node:crypto");
const { promisify } = require("node:util");
const { compileFunction } = require("node:vm");

const scryptAsync = promisify(crypto.scrypt);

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

async function showBalance(userData) {
  const balance = moneyFormat(userData);
  console.log(`\n${userData.user} seu saldo é de:`);
  console.log(balance);
  await rl.question("ENTER: ");
}

function moneyFormat(userData) {
  const currency = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
  return currency.format(userData.balance / 100);
}

async function deposit(userData) {
  const users = await loadUsers();

  const account = users.find((user) => user.id === userData.id);

  const value = await rl.question(" $ Insira um valor: ");

  const amount = Number(value);

  if (!Number.isFinite(amount) || amount <= 0) {
    console.log("Valor inválido!");
    await rl.question("ENTER: ");
    return;
  }

  account.balance += amount;

  userData.balance = account.balance;

  const data = JSON.stringify(users, null, 2);

  await fs.writeFile("./users.json", data);
  console.log("Depositado!");
  await rl.question("ENTER: ");
}

async function showAccount(userData) {
  while (true) {
    console.log("\nUsername: ", userData.user);
    console.log("Chave pix: ", userData.id);

    console.log("\nMENU");
    console.log("[1]Saldo", "[2]Pix", "[3]Historico");
    console.log("[4]Deposito", "[5]Saque", "[6]Sair");

    const answer = await rl.question("Aguardando resposta: \n");
    const options = ["1", "2", "3", "4", "5", "6"];
    if (!options.includes(answer)) {
      console.log("\nResposta Invalida!");
      await rl.question("ENTER: ");
    }

    switch (answer) {
      case "1":
        await showBalance(userData);
        break;

      case "2":
        //
        break;

      case "3":
        //
        break;

      case "4":
        await deposit(userData);
        break;

      case "5":
        //
        break;

      case "6":
        return;
        break;
    }

    if (["s", "Saldo"].includes(answer.toLocaleLowerCase())) {
    }
  }
}

async function makeUsersFile() {
  try {
    await fs.readFile("./users.json", "utf-8");
  } catch (e) {
    if (e.code === "ENOENT") {
      await fs.writeFile("./users.json", "[]");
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

  const usersObj = await loadUsers();

  const registeredUser = usersObj.find((data) => data.user === user);

  if (!registeredUser) {
    return {
      success: false,
      reason: "user_not_found",
    };
  }

  const { salt, passwordHash, ...userData } = registeredUser;

  const checkHash = await scryptAsync(key, registeredUser.salt, 64);

  const storedHash = Buffer.from(registeredUser.passwordHash, "hex");

  if (checkHash.length !== storedHash.length) {
    return {
      success: false,
      reason: "invalid_hash",
    };
  }

  const isValid = crypto.timingSafeEqual(checkHash, storedHash);

  if (isValid) {
    return {
      success: true,
      data: userData,
    };
  } else {
    return {
      success: false,
      reason: "invalid_password",
    };
  }
}

async function loadUsers() {
  const users = await fs.readFile("./users.json", "utf-8");
  return JSON.parse(users);
}

async function createAccount(credentials) {
  const usersObj = await loadUsers();
  const exist = usersObj.some((user) => user.user === credentials.user);

  if (exist) {
    console.log("\nEssa conta ja foi registrada!");
    console.log("Retorne ao menu e escolha a opcão [E]ntrar usando esses dados\n");
    return;
  }

  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(credentials.key, salt, 64);
  const hash = derivedKey.toString("hex");

  const newUser = {
    id: randomUUID(),
    user: credentials.user,
    salt,
    passwordHash: hash,
    balance: 0,
    transactions: [],
  };
  usersObj.push(newUser);
  const data = JSON.stringify(usersObj, null, 2);
  await fs.writeFile("./users.json", data);
  console.log("\nConta cadastrada com sucesso!");
  return;
}

async function checkAnswer() {
  while (true) {
    const r = await rl.question("Aguardando resposta: \n");

    if (["e", "entrar"].includes(r.toLocaleLowerCase())) {
      return await showEntrar();
    } else if (["c", "Cadastrar"].includes(r.toLocaleLowerCase())) {
      return await showCadastro();
    } else if (["s", "sair"].includes(r.toLocaleLowerCase())) {
      console.log("O Banco Central agradeçe sua preferencia até mais!");
      return { action: "exit" };
    } else {
      console.log("\nRESPOSTA INVALIDA!\n");
      await rl.question("ENTER: ");
      showMenu();
    }
  }
}

async function inicio() {
  await makeUsersFile();

  while (true) {
    showWelcome();
    showMenu();

    const answer = await checkAnswer();

    switch (answer.action) {
      case "login": {
        const result = await validateLogin(answer);
        if (result.success) {
          await showAccount(result.data);
        } else if (result.reason === "invalid_password") {
          console.log("senha incorreta!");
        } else if (result.reason === "user_not_found") {
          console.log("usuario não encontrado");
        } else if (result.reason === "invalid_hash") {
          console.log("Hash invalido ou corrompido");
        }
        break;
      }
      case "cadastro":
        await createAccount(answer);
        break;

      case "exit":
        rl.close();
        return;
    }
  }
}

inicio();
