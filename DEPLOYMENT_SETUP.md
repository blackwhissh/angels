# CI/CD Deployment Setup Guide

This guide will help you set up the CI/CD pipeline for automatic deployment to your server.

## Prerequisites

- Server with Docker and Docker Compose installed
- SSH access to your server
- GitHub repository with the code

## Step 1: SSH Key Setup

You need to set up SSH key authentication between GitHub Actions and your server.

### On Your Server

1. Generate an SSH key pair (if you don't have one):
   ```bash
   ssh-keygen -t rsa -b 4096 -C "github-actions-deploy"
   ```
   - Save it as `~/.ssh/github_actions_deploy` (or any name you prefer)
   - **Do NOT set a passphrase** (GitHub Actions needs passwordless SSH)

2. Add the public key to `authorized_keys`:
   ```bash
   cat ~/.ssh/github_actions_deploy.pub >> ~/.ssh/authorized_keys
   chmod 600 ~/.ssh/authorized_keys
   ```

3. Test SSH access locally:
   ```bash
   ssh -i ~/.ssh/github_actions_deploy user@your-server-ip
   ```

### On GitHub

1. Go to your GitHub repository
2. Navigate to **Settings** → **Secrets and variables** → **Actions**
3. Add the following secrets:

   - **`SERVER_HOST`**: Your server's IP address or hostname
     - Example: `192.168.1.100` or `myserver.example.com`
   
   - **`SERVER_USER`**: SSH username for your server
     - Example: `ubuntu` or `root` or `deploy`
   
   - **`SSH_PRIVATE_KEY`**: The **private** key content
     - Copy the entire content of `~/.ssh/github_actions_deploy` (the private key)
     - Include the `-----BEGIN OPENSSH PRIVATE KEY-----` and `-----END OPENSSH PRIVATE KEY-----` lines
   
   - **`SERVER_DEPLOY_PATH`**: Full path to your project directory on the server
     - Example: `/home/ubuntu/angels` or `/var/www/angels`
     - This is where your repository is cloned on the server

## Step 2: Server Setup

1. **Clone your repository on the server** (if not already done):
   ```bash
   cd /path/to/your/projects
   git clone <your-repo-url> angels
   cd angels
   git checkout cicd
   ```

2. **Ensure `.env.prod` file exists** in the project root:
   ```bash
   cd /path/to/angels
   # Create .env.prod file with your production environment variables
   ```

3. **Make the deployment script executable**:
   ```bash
   chmod +x scripts/deploy.sh
   ```

4. **Test the deployment script manually** (optional):
   ```bash
   cd /path/to/angels
   bash scripts/deploy.sh "api-gateway,auth-service" false
   ```

## Step 3: Verify GitHub Actions

1. Push a small change to the `cicd` branch
2. Go to your GitHub repository → **Actions** tab
3. You should see the workflow running
4. Check the logs to ensure everything works

## Troubleshooting

### SSH Connection Issues

- **Permission denied**: Make sure the private key in GitHub Secrets matches the public key on your server
- **Host key verification**: The workflow automatically adds your server to known_hosts
- **Connection timeout**: Check firewall settings and ensure SSH port (22) is open

### Deployment Script Issues

- **Script not found**: Verify `SERVER_DEPLOY_PATH` in GitHub Secrets matches your actual project path
- **Permission denied**: Run `chmod +x scripts/deploy.sh` on your server
- **Docker commands fail**: Ensure the user has Docker permissions (add to docker group: `sudo usermod -aG docker $USER`)

### Build Failures

- Check server logs: `docker-compose -f docker-compose.prod.yml logs <service-name>`
- Verify `.env.prod` file exists and has all required variables
- Check Docker daemon is running: `sudo systemctl status docker`

## Security Notes

- The SSH private key is stored securely in GitHub Secrets
- Never commit private keys to your repository
- Consider using a dedicated deployment user with limited permissions
- Regularly rotate SSH keys for better security

## Next Steps

Once everything is working on the `cicd` branch:
1. Test thoroughly
2. When ready, modify `.github/workflows/deploy.yml` to also trigger on `main` or `prod` branch
3. Update the workflow to use different branches for different environments if needed


