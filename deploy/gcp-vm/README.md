# RAVIX — Google Cloud VM Hosting Guide (Bot + API)

Aapko alag duplicate codebase maintain karne ki zaroorat nahi hai — ye repo already **Bot + API** aur **Vercel Dashboard** ke liye clean split architecture me hai (`dashboard/` sirf Vercel par deploy hota hai, VM par install nahi hota).

## 1. Google Cloud VM Banao
1. **Google Cloud Console → Compute Engine → VM Instances → Create Instance**
2. Machine type: **`e2-micro`** (free tier eligible) ya **`e2-small`** (recommended)
3. OS: **Ubuntu 22.04 / 24.04 LTS**, Disk: **20 GB**
4. Firewall: Check **Allow HTTP traffic** and **Allow HTTPS traffic**

## 2. Repo Clone & Setup (SSH into VM)
```bash
sudo apt-get update && sudo apt-get install -y git nginx certbot python3-certbot-nginx
git clone -b feat/ravix-phases-1-5 https://github.com/noreplycollegecrave-hue/ravix.git
cd ravix
cp deploy/gcp-vm/.env.gcp.example .env
nano .env   # apna DISCORD_TOKEN, CLIENT_SECRET, MONGODB_URI, SESSION_SECRET bharein
```

> **Tip:** Strong `SESSION_SECRET` generate karne ke liye:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

## 3. Bot + API Start Karo (PM2)
```bash
chmod +x deploy/gcp-vm/setup-vm.sh
./deploy/gcp-vm/setup-vm.sh
```

Verify:
```bash
pm2 status
curl http://127.0.0.1:3001/health
```

## 4. HTTPS Domain Set Karo (Nginx + Certbot)
1. Apne domain ka DNS **A record** (`api.yourdomain.com`) VM ke External IP par point karo.
2. `deploy/nginx/ravix.conf` copy karo `/etc/nginx/sites-available/ravix`, symlink enable karo, aur SSL lagao:
```bash
sudo cp deploy/nginx/ravix.conf /etc/nginx/sites-available/ravix
sudo nano /etc/nginx/sites-available/ravix   # domain replace karo
sudo ln -s /etc/nginx/sites-available/ravix /etc/nginx/sites-enabled/ravix
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d api.yourdomain.com
```

## 5. Discord Portal & Vercel Connect Karo
1. **Discord Developer Portal → OAuth2 → Redirects** me add karo:
   `https://api.yourdomain.com/auth/discord/callback`
2. **MongoDB Atlas → Network Access** me VM ka External IP allowlist karo.
3. **Vercel → Project Settings → Environment Variables** me add karo:
   - `VITE_API_URL` = `https://api.yourdomain.com`
4. Vercel par **Redeploy** click karo.

## Useful Commands
```bash
pm2 logs             # live logs
pm2 restart all      # restart bot + api
git pull && npm ci --omit=dev && pm2 restart all   # update
```
