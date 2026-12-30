import { createInterface } from "node:readline/promises";
import fs from "node:fs/promises";
import { randomUUID, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import chalk from "chalk";

const scryptAsync = promisify(scrypt);

const rl = createInterface({
  input: process.stdin,
  output: process.stdout,
});

function showWelcome() {
  console.clear();
  console.log("██████╗  █████╗ ███╗   ██╗ ██████╗ ██████╗");
  console.log("██╔══██╗██╔══██╗████╗  ██║██╔════╝██╔═══██╗");
  console.log("██████╔╝███████║██╔██╗ ██║██║     ██║   ██║");
  console.log("██╔══██╗██╔══██║██║╚██╗██║██║     ██║   ██║");
  console.log("██████╔╝██║  ██║██║ ╚████║╚██████╗╚██████╔╝");
  console.log("╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝ ╚═════╝");
  console.log("Seja bem-vindo ao Banco Central\n");
  console.log("████████");
  console.log("████████");

  console.log(
    chalk.bgHex("#00AEEF")("          ") +
      chalk.bgHex("#EC008C")("          ") +
      chalk.bgHex("#FFF200")("          ") +
      chalk.bgHex("#231F20")("          "),
  );
}

function showMenu() {
  console.log("[1]Entrar");
  console.log("[2]Cadastrar");
  console.log("[3]Sair");
}

async function pressEnter() {
  return await rl.question("ENTER: \n");
}

async function showBalance(userData) {
  const balance = moneyFormat(userData);
  console.log(`\n${userData.user} seu saldo é de:`);
  console.log(balance);
  await pressEnter();
  console.clear();
}

function moneyFormat(userData) {
  const currency = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  if (typeof userData === "object" && userData !== null) {
    return currency.format(userData.balance / 100);
  }

  return currency.format(userData / 100);
}

async function showHistory(userData) {
  if (Array.isArray(userData.transactions) && userData.transactions.length === 0) {
    console.log("Ainda não áh historico de tranferencia na sua conta!");
    await pressEnter();
    console.clear();
    return;
  }
  for (const transactions of userData.transactions) {
    console.log("");
    console.log(transactions.type);
    console.log(moneyFormat(transactions.amount));
    console.log(new Date(transactions.date).toLocaleString("pt-BR"), "\n");
  }
  await pressEnter();
  console.clear();
}

async function doPix(userData) {
  const users = await loadUsers();
  const pixKey = (await rl.question("Informe a chave pix: ")).trim();
  console.clear();

  const sender = users.find((user) => user.id === userData.id);
  const recipient = users.find((user) => user.id === pixKey);

  if (!recipient) {
    console.log("Destinatario não encontrado ou chave pix Invalida!");
    await pressEnter();
    console.clear();
    return;
  } else if (!sender) {
    console.log("Remetente não encontrado!");
    await pressEnter();
    console.clear();
    return;
  }

  if (recipient.id === sender.id) {
    console.log("\nQuerendo enviar pix para si mesmo?");
    console.log("Achou mesmo que eu não ia pensar nessa possibilidade?");
    console.log("É muito amor proprio! Transação negada!");
    await pressEnter();
    console.clear();
    return;
  }

  console.log(`\nDono da conta: ${recipient.user}`);
  const value = (await rl.question(" $ Quanto deseja enviar?: ")).trim();
  console.clear();

  const isValidFormat = /^\d+([.,]\d{1,2})?$/.test(value);

  if (!isValidFormat) {
    console.log("Formato inválido! Use o padrão 00,00 (ex: 10,50 ou 10)");
    await pressEnter();
    console.clear();
    return;
  }

  const amount = Math.round(Number(value.replace(",", ".")) * 100);

  if (amount <= 0) {
    console.log("Valor inválido");
    await pressEnter();
    console.clear();
    return;
  } else if (amount > sender.balance) {
    console.log("\nDebito maior que o saldo atual da conta!");
    await pressEnter();
    console.clear();
    return;
  }

  const date = new Date().toISOString();

  sender.transactions.push({
    id: randomUUID(),
    type: "pix_sent",
    amount,
    date,
  });

  recipient.transactions.push({
    id: randomUUID(),
    type: "pix_received",
    amount,
    date,
  });

  sender.balance -= amount;
  recipient.balance += amount;

  const data = JSON.stringify(users, null, 2);

  await fs.writeFile("./users.json", data);

  userData.balance = sender.balance;
  userData.transactions = sender.transactions;

  console.log("Pix feito com sucesso!");
  console.log("Quantia de: ", moneyFormat(amount));
  await pressEnter();
  console.clear();
}

async function witchdraw(userData) {
  const users = await loadUsers();
  const account = users.find((user) => user.id === userData.id);
  if (!account) {
    console.log("Conta não encontrada!");
    await pressEnter();
    console.clear();
    return;
  }
  const value = (await rl.question(" $ Quanto deseja retirar?: ")).trim();
  const isValidFormat = /^\d+([.,]\d{1,2})?$/.test(value);

  if (!isValidFormat) {
    console.log("Formato inválido! Use o padrão 00,00 (ex: 10,50 ou 10)");
    await pressEnter();
    console.clear();
    return;
  }

  const amount = Math.round(Number(value.replace(",", ".")) * 100);

  if (amount <= 0) {
    console.log("Valor inválido");
    await pressEnter();
    console.clear();
    return;
  } else if (amount > account.balance) {
    console.log("\nDebito maior que o saldo atual da conta!");
    await pressEnter();
    console.clear();
    return;
  }

  account.transactions.push({
    id: randomUUID(),
    type: "witchdraw",
    amount,
    date: new Date().toISOString(),
  });

  account.balance -= amount;

  const data = JSON.stringify(users, null, 2);

  await fs.writeFile("./users.json", data);

  userData.balance = account.balance;
  userData.transactions = account.transactions;

  console.log("\nRetirada efetuada com sucesso!");
  console.log("Quantia de: ", moneyFormat(amount));
  await pressEnter();
  console.clear();
}

async function deposit(userData) {
  const users = await loadUsers();
  const account = users.find((user) => user.id === userData.id);
  if (!account) {
    console.log("Conta não encontrada!");
    await pressEnter();
    console.clear();
    return;
  }
  const value = (await rl.question(" $ Insira um valor: ")).trim();
  const isValidFormat = /^\d+([.,]\d{1,2})?$/.test(value);

  if (!isValidFormat) {
    console.log("Formato inválido! Use o padrão 00,00 (ex: 10,50 ou 10).");
    await pressEnter();
    console.clear();
    return;
  }

  const amount = Math.round(Number(value.replace(",", ".")) * 100);

  if (amount <= 0) {
    console.log("Valor inválido!");
    await pressEnter();
    console.clear();
    return;
  }

  account.transactions.push({
    id: randomUUID(),
    type: "deposit",
    amount,
    date: new Date().toISOString(),
  });

  account.balance += amount;

  const data = JSON.stringify(users, null, 2);

  await fs.writeFile("./users.json", data);

  userData.balance = account.balance;
  userData.transactions = account.transactions;

  console.log("Depositado com sucesso!");
  console.log("Quantia de: ", moneyFormat(amount));
  await pressEnter();
  console.clear();
}

async function showAccount(userData) {
  const options = ["1", "2", "3", "4", "5", "6"];
  while (true) {
    console.log("\nUsername: ", userData.user);
    console.log("Chave pix: ", userData.id);

    console.log("\nMENU");
    console.log("[1]Saldo", "[2]Pix", "[3]Historico");
    console.log("[4]Deposito", "[5]Saque", "[6]Sair");

    const answer = await rl.question("Aguardando resposta: \n");
    if (!options.includes(answer)) {
      console.log("\nResposta Invalida!");
      await pressEnter();
      console.clear();
      continue;
    }

    switch (answer) {
      case "1":
        console.clear();
        await showBalance(userData);
        break;

      case "2":
        console.clear();
        await doPix(userData);
        break;

      case "3":
        console.clear();
        await showHistory(userData);
        break;

      case "4":
        console.clear();
        await deposit(userData);
        break;

      case "5":
        console.clear();
        await witchdraw(userData);
        break;

      case "6":
        console.clear();
        return;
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
  const user = await rl.question("Username: \n");
  console.clear();
  const key = await rl.question("Password: \n");
  console.clear();

  return {
    action: "login",
    user,
    key,
  };
}

async function showCadastro() {
  const user = await rl.question("Username: ");
  console.clear();
  const key = await rl.question("Password: ");
  console.clear();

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

  const isValid = timingSafeEqual(checkHash, storedHash);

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
    console.log("\nUsername Indisponivel!");
    await pressEnter();
    console.clear();
    return;
  }

  if (!credentials.user.trim() || !credentials.key.trim()) {
    console.log("\nUsername e senha não podem ficar vazios!");
    await pressEnter();
    console.clear();
    return;
  }

  const salt = randomBytes(16).toString("hex");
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
  await pressEnter();
  console.clear();
  return;
}

async function checkAnswer() {
  while (true) {
    const r = await rl.question("Aguardando resposta: \n");

    if (r === "1") {
      console.clear();
      return await showEntrar();
    } else if (r === "2") {
      console.clear();
      return await showCadastro();
    } else if (r === "3") {
      console.clear();
      console.log("O Banco Central agradeçe sua preferencia até mais!");
      return { action: "exit" };
    } else {
      console.clear();
      console.log("\nRESPOSTA INVALIDA!");
      await pressEnter();
      console.clear();
      showWelcome();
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
          console.log("\nsenha incorreta!");
          await pressEnter();
          console.clear();
        } else if (result.reason === "user_not_found") {
          console.log("\nusuario não encontrado");
          await pressEnter();
          console.clear();
        } else if (result.reason === "invalid_hash") {
          console.log("\nHash invalido ou corrompido");
          await pressEnter();
          console.clear();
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
