# Linux Setup Instructions

This guide will help you set up and run this Next.js application on a Linux system.

## Prerequisites

### 1. Install Node.js and npm

You need Node.js version 18 or higher. You can check if you have it installed:

```bash
node --version
npm --version
```

If you don't have Node.js installed, choose one of these methods:

**Option A: Using NodeSource (Recommended for most distributions)**
```bash
# For Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# For CentOS/RHEL/Fedora
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo yum install -y nodejs
```

**Option B: Using nvm (Node Version Manager)**
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload your shell configuration
source ~/.bashrc  # or ~/.zshrc

# Install Node.js
nvm install 20
nvm use 20
```

**Option C: Using your distribution's package manager**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install nodejs npm

# Fedora
sudo dnf install nodejs npm

# Arch Linux
sudo pacman -S nodejs npm
```

### 2. (Optional) Install pnpm

This project has both `package-lock.json` and `pnpm-lock.yaml`, so you can use either npm or pnpm. If you want to use pnpm:

```bash
npm install -g pnpm
```

## Setup Steps

### 1. Transfer the Project Files

Copy the entire project directory to your Linux machine. You can use:

- **SCP** (if you have SSH access):
  ```bash
  scp -r /path/to/code2 user@linux-machine:/home/user/
  ```

- **Git** (if the project is in a repository):
  ```bash
  git clone <repository-url>
  cd code2
  ```

- **USB drive or network share**: Simply copy the folder

### 2. Navigate to the Project Directory

```bash
cd code2
```

### 3. Install Dependencies

**Using npm:**
```bash
npm install
```

**Or using pnpm:**
```bash
pnpm install
```

This will install all required packages listed in `package.json`. This may take a few minutes.

### 4. Set Up Environment Variables

Create a `.env.local` file in the project root directory:

```bash
nano .env.local
```

Add the following environment variables:

```env
# Required: MongoDB connection string
MONGODB_URI=mongodb://localhost:27017/passitOn
# Or if using MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/passitOn

# Optional: JWT secret for authentication (change this to a secure random string)
JWT_SECRET=your-secret-key-change-this-in-production

# Optional: Set to production for production builds
NODE_ENV=development
```

**Important Notes:**
- Replace `MONGODB_URI` with your actual MongoDB connection string
- Change `JWT_SECRET` to a secure random string (you can generate one with: `openssl rand -base64 32`)
- Save the file (Ctrl+X, then Y, then Enter in nano)

### 5. Set Up MongoDB (if not already set up)

If you don't have MongoDB installed:

**Ubuntu/Debian:**
```bash
# Import MongoDB public GPG key
curl -fsSL https://pgp.mongodb.com/server-7.0.asc | sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

**Or use MongoDB Atlas (cloud-hosted):**
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string and use it in `.env.local`

### 6. Build the Application (for production)

For production use:
```bash
npm run build
```

### 7. Run the Application

**Development mode:**
```bash
npm run dev
```

The application will start on `http://localhost:3000`

**Production mode:**
```bash
npm run build
npm start
```

## Troubleshooting

### Port 3000 is already in use

If port 3000 is occupied, you can change it:

```bash
PORT=3001 npm run dev
```

Or set it in your `.env.local`:
```env
PORT=3001
```

### MongoDB connection errors

- Ensure MongoDB is running: `sudo systemctl status mongod`
- Check your `MONGODB_URI` in `.env.local` is correct
- If using MongoDB Atlas, ensure your IP is whitelisted in the Atlas dashboard

### Permission errors

If you encounter permission errors:
```bash
# Make sure you have write permissions
sudo chown -R $USER:$USER .
```

### Missing dependencies

If you see module not found errors:
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Additional Notes

- The application uses Next.js 14, which requires Node.js 18.17 or later
- Some native dependencies (like `kerberos`, `snappy`) may require build tools:
  ```bash
  # Ubuntu/Debian
  sudo apt install build-essential python3
  
  # Fedora
  sudo dnf install gcc gcc-c++ make python3
  ```
- For production deployment, consider using a process manager like PM2:
  ```bash
  npm install -g pm2
  npm run build
  pm2 start npm --name "nextjs-app" -- start
  ```

## Quick Start Summary

```bash
# 1. Install Node.js (if needed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# 2. Navigate to project
cd code2

# 3. Install dependencies
npm install

# 4. Create .env.local with MONGODB_URI and JWT_SECRET
nano .env.local

# 5. Run the app
npm run dev
```

Visit `http://localhost:3000` in your browser!

