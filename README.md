# GrantFlow

> **Confianza programable para el financiamiento de proyectos.**

**GrantFlow es un proyecto que desarrollé de manera individual durante la hackathon de Ethereum Lima**, con el objetivo de explorar cómo blockchain y los smart contracts pueden utilizarse para hacer que el financiamiento de proyectos sea más transparente, verificable y programable.

## 💡 La idea

La problemática que busco abordar es sencilla: en muchos programas de grants, los fondos se entregan de manera anticipada y el seguimiento del avance depende de procesos manuales, intermediarios y mecanismos que pueden ser difíciles de verificar.

GrantFlow utiliza **smart contracts** para programar cómo se distribuyen los fondos de un proyecto.

En lugar de entregar todo el financiamiento de una sola vez, los fondos se bloquean en el smart contract y se dividen en **milestones**. Cada milestone representa una etapa específica del proyecto y tiene asociado un monto determinado.

Cuando un milestone es aprobado, los fondos correspondientes pueden ser liberados directamente al beneficiario.

GrantFlow propone un flujo completamente verificable en blockchain:

```text
Crear Grant
     │
     ▼
Bloquear fondos
     │
     ▼
Definir Milestones
     │
     ▼
Aprobar Milestone
     │
     ▼
Liberar fondos
```

Cada grant es administrado por un smart contract desplegado en **Arbitrum Sepolia**.

### Principios

* 🔐 **Fondos controlados por smart contracts**
* 🎯 **Financiamiento basado en milestones**
* ⛓️ **Verificación on-chain**
* 💸 **Pagos programables**
* 🔎 **Estado transparente del financiamiento**
* 🦊 **Integración con MetaMask**

---

## ✨ Funcionalidades

### Crear Grants

El creador especifica:

* Dirección de la wallet del beneficiario
* Monto total del financiamiento en ETH

El ETH se transfiere al smart contract y queda asociado al grant.

### Crear Milestones

Cada grant puede contener múltiples milestones.

Cada milestone incluye:

* Descripción
* Monto asignado
* Estado de aprobación
* Estado de liberación

Ejemplo:

```text
Grant #1
│
├── Milestone #0
│   ├── Descripción: MVP completado
│   ├── Monto: 0.00005 ETH
│   └── Estado: Pendiente de aprobación
│
└── Milestone #1
    ├── Descripción: Despliegue en producción
    ├── Monto: 0.00005 ETH
    └── Estado: Pendiente de aprobación
```

### Aprobar Milestones

Solo el creador del grant puede aprobar un milestone.

Una vez aprobado, el milestone queda habilitado para liberar los fondos correspondientes.

### Liberar fondos

Un milestone aprobado puede ser liberado al beneficiario.

El smart contract transfiere automáticamente el monto correspondiente.

---

## 🏗️ Arquitectura

```text
┌───────────────────────────────┐
│          Next.js App          │
│                               │
│  Creación de Grants           │
│  Gestión de Milestones        │
│  Visualización de Grants      │
└───────────────┬───────────────┘
                │
                │ Viem
                ▼
┌───────────────────────────────┐
│           MetaMask            │
│                               │
│       Wallet & Signing        │
└───────────────┬───────────────┘
                │
                │ Transacciones
                ▼
┌───────────────────────────────┐
│       Arbitrum Sepolia        │
│                               │
│       GrantFlowV2.sol         │
│                               │
│  ┌─────────────────────────┐  │
│  │ Grants                  │  │
│  │ Milestones              │  │
│  │ Aprobaciones            │  │
│  │ Liberación de fondos    │  │
│  └─────────────────────────┘  │
└───────────────────────────────┘
```

---

## 🧠 Smart Contract

La lógica principal está implementada en `GrantFlowV2.sol`.

### Grant

Cada grant almacena:

```solidity
struct Grant {
    address creator;
    address recipient;
    uint256 totalAmount;
    uint256 releasedAmount;
    bool active;
    uint256 milestoneCount;
}
```

### Milestone

Cada milestone contiene:

```solidity
struct Milestone {
    string description;
    uint256 amount;
    bool approved;
    bool released;
}
```

### Funciones principales

| Función              | Descripción                          |
| -------------------- | ------------------------------------ |
| `createGrant()`      | Crea un grant y bloquea los fondos   |
| `addMilestone()`     | Añade un milestone a un grant        |
| `approveMilestone()` | Aprueba un milestone                 |
| `releaseMilestone()` | Libera los fondos del milestone      |
| `getMilestone()`     | Consulta información de un milestone |
| `grants()`           | Consulta información de un grant     |
| `grantCount()`       | Devuelve el número de grants creados |

---

## ⛓️ Contrato desplegado

Actualmente GrantFlow está desplegado en:

**Arbitrum Sepolia**

### GrantFlowV2

```text
0xeac49746e66571899fa584ad4a0bd69a6e71ffea
```

Puedes consultar el contrato y sus transacciones directamente en Arbiscan:

[Ver GrantFlowV2 en Arbiscan](https://sepolia.arbiscan.io/address/0xeac49746e66571899fa584ad4a0bd69a6e71ffea?utm_source=chatgpt.com)

---

## 🛠️ Tecnologías utilizadas

### Frontend

* [Next.js](https://nextjs.org/)
* React
* TypeScript
* Tailwind CSS

### Blockchain

* Solidity `0.8.28`
* [Hardhat](https://hardhat.org/)
* [Viem](https://viem.sh/)
* MetaMask
* Arbitrum Sepolia

### Desarrollo

* Node.js
* npm
* TypeScript
* Hardhat Tests

---

## 📋 Requisitos

Para ejecutar GrantFlow localmente necesitas:

* Node.js 20 o superior
* npm
* MetaMask
* Arbitrum Sepolia configurada en MetaMask
* ETH de prueba en Arbitrum Sepolia

---

## ⚙️ Instalación

Clona el repositorio:

```bash
git clone git@github.com:Shine299/grantflow.git
cd grantflow
```

Instala las dependencias:

```bash
npm install
```

---

## 🔐 Variables de entorno

Si vas a utilizar las funcionalidades de Hardhat que requieren conexión a una red, crea un archivo `.env`.

Ejemplo:

```env
SEPOLIA_RPC_URL=tu_rpc_de_sepolia
SEPOLIA_PRIVATE_KEY=tu_private_key

ARBITRUM_SEPOLIA_RPC_URL=tu_rpc_de_arbitrum_sepolia
ARBITRUM_SEPOLIA_PRIVATE_KEY=tu_private_key
```

> ⚠️ **Nunca subas claves privadas, API keys ni archivos `.env` a GitHub.**

Asegúrate de que `.env` esté incluido en `.gitignore`.

---

## 💻 Ejecutar la aplicación

Inicia el servidor de desarrollo:

```bash
npm run dev
```

Luego abre:

```text
http://localhost:3000
```

Si el puerto `3000` ya está ocupado, Next.js utilizará automáticamente otro puerto disponible, como `3001`.

---

## 🧪 Tests

GrantFlow incluye tests de Solidity y Node.js.

Compilar los smart contracts:

```bash
npx hardhat compile
```

Ejecutar toda la suite de pruebas:

```bash
npx hardhat test
```

### Estado actual

```text
14 passing
3 tests de Solidity
11 tests de Node.js
```

Las pruebas cubren:

* Creación de grants
* Financiamiento mediante ETH
* Creación de milestones
* Validación del monto de milestones
* Aprobación de milestones
* Liberación de milestones
* Control de acceso
* Prevención de doble liberación

---

## 🔨 Build de producción

Para comprobar que la aplicación puede compilarse correctamente:

```bash
npm run build
```

El proceso debería finalizar con:

```text
✓ Finished TypeScript
✓ Collecting page data
✓ Generating static pages
✓ Finalizing page optimization
```

---

## 🔄 Ciclo de vida de un Grant

### 1. Crear el Grant

El creador define el beneficiario y el monto total.

```text
Creator
   │
   ▼
GrantFlow Smart Contract
   │
   └── ETH bloqueado
```

### 2. Definir Milestones

El creador divide el financiamiento en diferentes etapas.

```text
Grant: 0.0001 ETH

Milestone 0 → 0.00005 ETH
Milestone 1 → 0.00005 ETH
```

### 3. Aprobar

Cuando un milestone cumple las condiciones establecidas, el creador puede aprobarlo.

```text
Pending → Approved
```

### 4. Liberar

Una vez aprobado, el milestone puede liberar sus fondos.

```text
Approved → Released
               │
               └── ETH → Recipient
```

---

## 🔒 Modelo de seguridad

GrantFlow utiliza reglas implementadas directamente en el smart contract para controlar el flujo de financiamiento.

Entre las principales restricciones:

* Solo el creador del grant puede aprobar milestones.
* Solo los milestones aprobados pueden ser liberados.
* Un milestone no puede ser liberado dos veces.
* Los milestones no pueden superar los fondos disponibles del grant.
* El monto liberado se registra on-chain.
* Los fondos permanecen bajo control del smart contract durante el proceso.

> ⚠️ **GrantFlow está actualmente diseñado para experimentación y demostraciones en testnet. No ha sido sometido a una auditoría profesional de seguridad. No utilices fondos reales.**

---

## 📸 Demo

La aplicación permite:

1. 🔗 Conectar una wallet mediante MetaMask.
2. 💰 Crear un Grant.
3. ⛓️ Consultar el Grant directamente desde blockchain.
4. 🎯 Añadir Milestones.
5. ✅ Aprobar Milestones.
6. 💸 Liberar los fondos correspondientes.

---

## 🗺️ Roadmap

Algunas funcionalidades previstas para futuras versiones:

* [ ] Envío de evidencias por parte del beneficiario
* [ ] Sistema de revisión/verificación
* [ ] Roles de reviewers o verificadores
* [ ] Aprobación mediante DAO
* [ ] Grants con múltiples beneficiarios
* [ ] Soporte para tokens ERC-20
* [ ] Dashboard de analítica de grants
* [ ] Almacenamiento de evidencias mediante IPFS/Arweave
* [ ] Despliegue en mainnet
* [ ] Auditoría profesional del smart contract

---

## 🤝 Contribuir

Las contribuciones, ideas y mejoras son bienvenidas.

Puedes hacer fork del repositorio, crear una nueva rama y enviar un Pull Request.

```bash
git checkout -b feature/nueva-funcionalidad
git commit -m "feat: agregar nueva funcionalidad"
git push origin feature/nueva-funcionalidad
```

---

## 📄 Licencia

Este proyecto fue desarrollado como un proyecto experimental de Web3 y hackathon.

---

## 👨‍💻 Autor

**Shine299**

Estudiante de Ingeniería de Sistemas interesado en desarrollo de software, blockchain, cloud computing y comunidades tecnológicas.

GitHub:

[@Shine299](https://github.com/Shine299?utm_source=chatgpt.com)

---

## ⭐ GrantFlow

> **El financiamiento no debería depender únicamente de la confianza.**
>
> **Puede ser programado y verificado mediante código.**

