# 🚀 PageSpeed Checker

[English version below](#-pagespeed-checker-english)

Uma ferramenta poderosa e auto-hospedada para monitoramento de performance web. Acompanhe suas Core Web Vitals e métricas do Lighthouse (Performance, Acessibilidade, Melhores Práticas, SEO) ao longo do tempo, tanto para Mobile quanto para Desktop.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![PHP](https://img.shields.io/badge/PHP-8.x-purple.svg)
![Vue](https://img.shields.io/badge/Vue.js-3.x-42b883.svg)

## ✨ Funcionalidades

- **Monitoramento Automatizado**: Defina frequências de verificação individuais (Diário/Semanal) para cada URL.
- **Métricas Detalhadas**: Captura pontuações de Performance, Acessibilidade, Melhores Práticas e SEO.
- **Comparação de Estratégias**: Rastreia automaticamente as versões Mobile e Desktop.
- **Histórico de Dados**: Visualize tendências de performance ao longo do tempo com gráficos interativos.
- **Interface Moderna**: Dashboard responsivo construído com Vue 3 e Tailwind CSS.
- **Backend Leve**: PHP nativo com banco de dados SQLite para fácil implantação.

## 🛠️ Tecnologias

- **Frontend**: Vue.js 3, Vite, Tailwind CSS, Chart.js / ApexCharts.
- **Backend**: PHP (Nativo), SQLite.
- **Worker**: Script Cron para automação das verificações.

## 📋 Pré-requisitos

- PHP 8.x ou superior
- Extensão SQLite para PHP
- Node.js & npm (para desenvolvimento do frontend)
- Uma chave de API do Google PageSpeed Insights ([Obtenha aqui](https://developers.google.com/speed/docs/insights/v5/get-started))

## 🚀 Instalação

### 1. Clonar o repositório
```bash
git clone https://github.com/therodrigot/pagespeedchecker.git
cd pagespeedchecker
```

### 2. Configurar o Backend
- Renomeie `config.example.php` para `config.php`.
- Abra o `config.php` e adicione sua chave de API do Google.
```php
define('API_KEY', 'SUA_CHAVE_AQUI');
```

### 3. Inicializar o Banco de Dados
Execute o script de inicialização para criar o arquivo SQLite:
```bash
php init_db.php
```

### 4. Configurar o Frontend
```bash
cd frontend
npm install
npm run build
```

### 5. Configurar o Cron Job
Para automatizar as verificações, adicione um cron job no seu servidor que execute o `cron.php` regularmente:
```bash
# Exemplo: Rodar a cada hora para verificar tarefas pendentes
* * * * * php /caminho/para/projeto/cron.php >> /caminho/para/projeto/logs/cron.log 2>&1
```

## 🖥️ Uso

1. **Dashboard**: Acesse a interface principal através do seu servidor web.
2. **Adicionar URLs**: Insira as URLs que deseja monitorar e selecione a frequência.
3. **Analisar**: Clique em qualquer URL da lista para ver gráficos históricos detalhados e as últimas notas.

---

# 🚀 PageSpeed Checker (English)

A powerful, self-hosted web performance monitoring tool. Track your Core Web Vitals and Lighthouse metrics (Performance, Accessibility, Best Practices, SEO) over time for both Mobile and Desktop.

## ✨ Features

- **Automated Monitoring**: Set individual check frequencies (Daily/Weekly) for each URL.
- **Detailed Metrics**: Captures Performance, Accessibility, Best Practices, and SEO scores.
- **Strategy Comparison**: Automatically tracks both Mobile and Desktop versions.
- **Historical Data**: Visualize performance trends over time with interactive charts.
- **Modern UI**: Clean, responsive dashboard built with Vue 3 and Tailwind CSS.
- **Lightweight Backend**: Minimal PHP with SQLite database for easy deployment.

## 🛠️ Technology Stack

- **Frontend**: Vue.js 3, Vite, Tailwind CSS, Chart.js / ApexCharts.
- **Backend**: PHP (Native), SQLite.
- **Worker**: Background Cron job for automated scans.

## 📋 Prerequisites

- PHP 8.x or higher
- SQLite extension for PHP
- Node.js & npm (for frontend development)
- A Google PageSpeed Insights API Key ([Get one here](https://developers.google.com/speed/docs/insights/v5/get-started))

## 🚀 Installation

### 1. Clone the repository
```bash
git clone https://github.com/therodrigot/pagespeedchecker.git
cd pagespeedchecker
```

### 2. Configure the Backend
- Rename `config.example.php` to `config.php`.
- Open `config.php` and add your Google PageSpeed API Key.
```php
define('API_KEY', 'YOUR_API_KEY_HERE');
```

### 3. Initialize the Database
Run the initialization script:
```bash
php init_db.php
```

### 4. Setup the Frontend
```bash
cd frontend
npm install
npm run build
```

### 5. Configure the Cron Job
Add a cron job to your server to run `cron.php` regularly:
```bash
* * * * * php /path/to/project/cron.php >> /path/to/project/logs/cron.log 2>&1
```
