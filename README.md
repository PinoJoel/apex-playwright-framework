# Oracle APEX Playwright Framework (TypeScript + POM + SQL Seeding)

[![Oracle APEX Playwright CI](https://github.com/PinoJoel/apex-playwright-framework/actions/workflows/playwright-apex.yml/badge.svg)](https://github.com/PinoJoel/apex-playwright-framework/actions/workflows/playwright-apex.yml)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Oracle APEX](https://img.shields.io/badge/Oracle%20APEX-F80000?style=flat-square&logo=oracle&logoColor=white)
![SQL](https://img.shields.io/badge/SQL%20Seeding-336791?style=flat-square&logo=sqlite&logoColor=white)

Framework de automatización E2E diseñado específicamente para aplicaciones empresariales **Oracle APEX** usando **Playwright + TypeScript**, arquitectura **Page Object Model (POM)**, componentes reutilizables de APEX (**Interactive Grid**, **Popup LOV**, **Modales**), sembrado determinístico de datos vía **SQL** y ejecución continua en **GitHub Actions**.

---

## 📋 Cobertura de Pruebas

| ID | Escenario | Tipo | Validación Principal |
| :--- | :--- | :--- | :--- |
| `TC01` | Login válido en portal APEX | Auth / Smoke | Redirección a Interactive Grid y región visible |
| `TC02` | Login con credenciales inválidas | Auth / Negativo | Alerta `.t-Alert--warning` con mensaje de error |
| `TC03` | Alta de crédito vía Modal + Popup LOV | CRUD / E2E | Selección de cliente en LOV, guardado y fila en Grid |
| `TC04` | Edición de crédito sembrado por SQL | CRUD / E2E | Búsqueda en IG, edición en modal y persistencia |
| `TC05` | Eliminación de crédito en Interactive Grid | CRUD / E2E | Eliminación de fila y desaparición inmediata en tabla |
| `TC06` | Validación de cliente obligatorio (Popup LOV) | Validación | Bloqueo de guardado y alerta de campo LOV requerido |
| `TC07` | Validación de monto mayor a cero | Validación | Regla de negocio financiera (`amount > 0`) en modal |
| `TC08` | Filtrado de reporte financiero por estado | Reportes | Conteo exacto de registros y suma total de montos |
| `TC09` | Exportación de reporte filtrado a CSV | Reportes | Descarga de `.csv` y verificación de contenido filtrado |

---

## 🏗️ Arquitectura del Proyecto

```text
apex-playwright-framework/
├── .github/workflows/
│   └── playwright-apex.yml      # CI/CD con GitHub Secrets y reporte HTML
├── db/
│   ├── schema.sql               # DDL de usuarios, clientes y solicitudes
│   ├── seed.sql                 # Datos determinísticos sembrados por SQL
│   └── seeder.ts                # Ejecutor de sembrado SQLite (node:sqlite)
├── demo-apex-app/
│   └── server.ts                # App demo compatible con DOM de Oracle APEX
├── src/
│   ├── config/env.ts            # Carga de credenciales (.env / LinkedInBot/.env / Secrets)
│   ├── components/
│   │   ├── InteractiveGrid.ts   # Componente reutilizable APEX Interactive Grid
│   │   ├── PopupLOV.ts          # Componente reutilizable APEX Popup LOV
│   │   └── ApexModal.ts         # Componente reutilizable APEX Modal Dialog
│   └── pages/
│       ├── LoginPage.ts         # Page Object de autenticación
│       ├── CreditsGridPage.ts   # Page Object de gestión de créditos
│       └── ReportsPage.ts       # Page Object de reportes y exportación CSV
├── tests/
│   ├── auth.spec.ts
│   ├── credits-crud.spec.ts
│   ├── validations.spec.ts
│   └── reports.spec.ts
├── playwright.config.ts
└── tsconfig.json
```

---

## ⚙️ Ejecución Local

1. **Instalar dependencias y navegador:**
   ```bash
   npm install
   npx playwright install chromium
   ```
2. **Sembrar base de datos SQL y ejecutar la suite:**
   ```bash
   npm run db:seed
   npm test
   ```
3. **Ver el reporte HTML interactivo:**
   ```bash
   npm run report
   ```

> **Credenciales y entornos:** Por defecto el framework levanta la app demo Oracle APEX local (`http://127.0.0.1:4173`) para correr de forma 100% determinística. Para apuntar a un workspace real de Oracle APEX, configurá `APEX_BASE_URL`, `APEX_USERNAME` y `APEX_PASSWORD` en **GitHub Secrets** (para CI) o en `LinkedInBot/.env` / `.env` (para local).

---

👤 **Autor:** Joel Pino — QA Automation Engineer & SDET | [LinkedIn](https://www.linkedin.com/in/pinojoe/)
