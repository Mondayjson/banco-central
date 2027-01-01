import { createInterface } from "node:readline/promises";
import fs from "node:fs/promises";
import { randomUUID, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import chalk from "chalk";

const scryptAsync = promisify(scrypt);
const sleep = (ms) =>
  new Promise(resolve => setTimeout(resolve, ms));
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
  console.log(chalk.bold(" Seja bem-vindo ao Banco Central "));
}
function showMenu() {
  console.log(chalk.black.bgWhite("\nMENU:"));
  console.log("[1]Entrar");
  console.log("[2]Cadastrar");
  console.log("[3]Sair");
}

async function pressEnter() {
  return await rl.question(chalk.grey.bold("ENTER:"));
}

async function showBalance(userData) {
  const balance = moneyFormat(userData);
  console.log(chalk.green.bold(`\n${userData.user} seu saldo é de:`));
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
async function asyncmsg() {

  await sleep(100)
  console.log(
    "[ FATAL ERROR ] — KERNEL_EXCEPTION_0x0000NULL",

    "[22:04:13.001] Initializing reality.engine...",
    "[22:04:13.002] WARNING: Memory address 0xVOID is unreachable.",
    "[22:04:13.004] Loading consciousness.dll........ FAILED",
    "[22:04:13.005] ERROR: Time variable is not responding.",
    "[22:04:13.006] Attempting to restore previous timeline...")

  await sleep(200)
  console.log("> 0x00000000: SYSTEM BREACH DETECTED",
    "> 0x00000001: UNKNOWN ENTITY FOUND IN MEMORY",
    "> 0x00000002: REALITY BUFFER OVERFLOW",
    "> 0x00000003: USER_SESSION CORRUPTED",
    "> 0x00000004: WHY ARE YOU STILL RUNNING?")

  await sleep(400)
  console.log("[!!!] CRITICAL EXCEPTION: EXISTENCE_NOT_FOUND",

    "Reconstructing system...",
    "████████░░░░░░░░ 47%")

  await sleep(900)
  console.clear()
  console.log("THE VOID HAS RETURNED.")


  await sleep(1000)
  console.clear()
  console.log("")

  await sleep(1100)
  console.clear()
  console.log("THE VOID HAS RETURNED.")

  await sleep(1200)
  console.clear()
  console.log("")

  await sleep(1300)
  console.clear()
  console.log("THE VOID HAS RETURNED.")

  await sleep(1500)

}

async function easterEgg(param) {
  const alert = 10000
  const limit = 1000000000
  const danger = 100000000000000

  if (param >= alert && param < limit) {
    console.log(chalk.yellow.bold(" ! Cuidado com depositos altos"))
    await pressEnter()
    console.clear()
  } else if (param >= limit && param <= danger) {
    await asyncmsg()
    console.clear()
    await rl.question(chalk.yellow.bold("continue?"))
  } else if (param > danger) {
    const frase = "WHAT HAVE YOU DONE???"
    const frase2 = "I WARNED YOUUU!!!"
    while (true) {
      console.log(chalk.red.bold(frase))
      console.log(chalk.yellow.bold(frase2))
    }
  }
}

async function easterEgg2() {
  console.log(chalk.yellow.bold("THE ABSOLUTE SOLVER WATCHES YOU..."))
  await pressEnter()
  console.clear()
}

async function showHistory(userData) {
  console.clear()
  if (Array.isArray(userData.transactions) && userData.transactions.length === 0) {
    console.log(chalk.yellow.bold("Ainda não áh historico de tranferencia na sua conta!"));
    await pressEnter();
    console.clear()
    showWelcome()
    showMenu()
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
  const pixKey = (await rl.question(chalk.yellow.bold("Informe a chave pix: "))).trim();
  console.clear();

  const sender = users.find((user) => user.id === userData.id);
  const recipient = users.find((user) => user.id === pixKey);

  if (!recipient) {
    console.log(chalk.red.bold("Destinatario não encontrado ou chave pix Invalida!"));
    await pressEnter();
    console.clear();
    return;
  } else if (!sender) {
    console.log(chalk.red.bold("Remetente não encontrado!"));
    await pressEnter();
    console.clear();
    return;
  }

  if (recipient.id === sender.id) {
    console.log(chalk.cyan.bold("\nQuerendo enviar pix para si mesmo?"));
    console.log(chalk.yellow.bold("Achou mesmo que eu não ia pensar nessa possibilidade?"));
    console.log(chalk.red.bold("É muito amor proprio! Transação negada!"));
    await pressEnter();
    console.clear();
    return;
  }

  console.log(chalk.green.bold(`\nDono da conta: ${recipient.user}`));
  const value = (await rl.question(chalk.yellow.bold(" $ Quanto deseja enviar?: "))).trim();
  console.clear();

  const isValidFormat = /^\d+([.,]\d{1,2})?$/.test(value);

  if (!isValidFormat) {
    console.log(chalk.red.bold("Formato inválido! Use o padrão 00,00 (ex: 10,50 ou 10)"));
    await pressEnter();
    console.clear();
    return;
  }

  const amount = Math.round(Number(value.replace(",", ".")) * 100);

  if (amount <= 0) {
    console.log(chalk.red.bold("Valor inválido"));
    await pressEnter();
    console.clear();
    return;
  } else if (amount > sender.balance) {
    console.log(chalk.red.bold("\nDebito maior que o saldo atual da conta!"));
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

  console.log(chalk.green.bold("Pix feito com sucesso!"));
  console.log(chalk.bold("Quantia de: ", moneyFormat(amount)));
  await pressEnter();
  console.clear();
}

async function witchdraw(userData) {
  const users = await loadUsers();
  const account = users.find((user) => user.id === userData.id);
  if (!account) {
    console.log(chalk.red.bold("Conta não encontrada!"));
    await pressEnter();
    console.clear();
    return;
  }
  const value = (await rl.question(chalk.yellow.bold(" $ Quanto deseja retirar?: "))).trim();
  const isValidFormat = /^\d+([.,]\d{1,2})?$/.test(value);

  if (!isValidFormat) {
    console.log(chalk.red.bold("Formato inválido! Use o padrão 00,00 (ex: 10,50 ou 10)"));
    await pressEnter();
    console.clear();
    return;
  }

  const amount = Math.round(Number(value.replace(",", ".")) * 100);

  if (amount <= 0) {
    console.log(chalk.red.bold("Valor inválido"));
    await pressEnter();
    console.clear();
    return;
  } else if (amount > account.balance) {
    console.log(chalk.red.bold("\nDebito maior que o saldo atual da conta!"));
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

  console.log(chalk.green.bold("\nRetirada efetuada com sucesso!"));
  console.log(chalk.bold("Quantia de: ", moneyFormat(amount)));
  await pressEnter();
  console.clear();
}

async function deposit(userData) {
  const users = await loadUsers();
  const account = users.find((user) => user.id === userData.id);
  if (!account) {
    console.log(chalk.red.bold("Conta não encontrada!"));
    await pressEnter();
    console.clear();
    return;
  }
  const value = (await rl.question(chalk.yellow.bold(" $ Insira um valor: "))).trim();
  const isValidFormat = /^\d+([.,]\d{1,2})?$/.test(value);

  if (!isValidFormat) {
    console.log(chalk.red.bold("Formato inválido! Use o padrão 00,00 (ex: 10,50 ou 10)."));
    await pressEnter();
    console.clear();
    return;
  }

  const amount = Math.round(Number(value.replace(",", ".")) * 100);

  if (amount <= 0) {
    console.log(chalk.red.bold("Valor inválido!"));
    await pressEnter();
    console.clear();
    return;
  }
  await easterEgg(amount)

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

  console.log(chalk.green.bold("Depositado com sucesso!"));
  console.log(chalk.bold("Quantia de: ", moneyFormat(amount)));
  await pressEnter();
  console.clear();
}

async function showAccount(userData) {
  const options = ["1", "2", "3", "4", "5", "6"];
  while (true) {
    console.log(chalk.green.bold("\nUsername: ", userData.user));
    console.log(chalk.cyan.bold("Chave pix: ", userData.id));

    console.log(chalk.black.bgWhite("\nMENU:"));
    console.log("[1]Saldo", "[2]Pix", "[3]Historico");
    console.log("[4]Deposito", "[5]Saque", "[6]Sair");

    const answer = await rl.question(chalk.yellow.bold("\nAguardando resposta: \n"));
    console.clear()
    if (!options.includes(answer)) {
      console.log(chalk.red.bold("\nResposta Invalida!"));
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
  const user = await rl.question(chalk.bold("Username: \n"));
  console.clear();
  const key = await rl.question(chalk.bold("Password: \n"));
  console.clear();

  return {
    action: "login",
    user,
    key,
  };
}

async function showCadastro() {
  const user = await rl.question(chalk.bold("Username: "));
  console.clear();
  const key = await rl.question(chalk.bold("Password: "));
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
    console.log(chalk.red.bold("\nUsername Indisponivel!"));
    await pressEnter();
    console.clear();
    return;
  }

  if (!credentials.user.trim() || !credentials.key.trim()) {
    console.log(chalk.red.bold("\nUsername e senha não podem ficar vazios!"));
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
  console.log(chalk.green.bold("\nConta cadastrada com sucesso!"));
  await pressEnter();
  console.clear();
  return;
}

async function checkAnswer() {
  while (true) {
    const r = await rl.question(chalk.yellow.bold("\nAguardando resposta: \n"));

    if (r === "000") {
      console.clear()
      await easterEgg2()
      return
    } else if (r === "1") {
      console.clear();
      return await showEntrar();
    } else if (r === "2") {
      console.clear();
      return await showCadastro();
    } else if (r === "3") {
      console.clear();
      console.log(chalk.green.bold("O Banco Central agradeçe sua preferencia até mais!"));
      return { action: "exit" };
    } else {
      console.clear();
      console.log(chalk.red.bold("\nRESPOSTA INVALIDA!"));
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

    let answer = await checkAnswer();

    if (typeof answer !== "object") {
      continue
    }

    switch (answer.action) {
      case "login": {
        const result = await validateLogin(answer);
        if (result.success) {
          await showAccount(result.data);
        } else if (result.reason === "invalid_password") {
          console.log(chalk.red.bold("\nsenha incorreta!"));
          await pressEnter();
          console.clear();
        } else if (result.reason === "user_not_found") {
          console.log(chalk.red.bold("\nusuario não encontrado"));
          await pressEnter();
          console.clear();
        } else if (result.reason === "invalid_hash") {
          console.log(chalk.red.bold("\nHash invalido ou corrompido"));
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
