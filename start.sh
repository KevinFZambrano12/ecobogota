#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${GREEN}"
echo "  ███████╗ ██████╗ ██████╗ ██████╗  ██████╗  ██████╗  ██████╗ ████████╗ █████╗ "
echo "  ██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔═══██╗██╔════╝ ██╔═══██╗╚══██╔══╝██╔══██╗"
echo "  █████╗  ██║     ██║   ██║██████╔╝██║   ██║██║  ███╗██║   ██║   ██║   ███████║"
echo "  ██╔══╝  ██║     ██║   ██║██╔══██╗██║   ██║██║   ██║██║   ██║   ██║   ██╔══██║"
echo "  ███████╗╚██████╗╚██████╔╝██████╔╝╚██████╔╝╚██████╔╝╚██████╔╝   ██║   ██║  ██║"
echo "  ╚══════╝ ╚═════╝ ╚═════╝ ╚═════╝  ╚═════╝  ╚═════╝  ╚═════╝   ╚═╝   ╚═╝  ╚═╝"
echo -e "${NC}"
echo -e "${CYAN}  Aplicación distribuida de gestión de residuos sólidos - Bogotá${NC}"
echo -e "${CYAN}  UMB · Ingeniería de Software · Sistemas Distribuidos 2026${NC}"
echo ""

# ── Validaciones previas ────────────────────────────────────────────────
check_cmd() {
  if ! command -v "$1" &>/dev/null; then
    echo -e "${YELLOW}⚠  '$1' no encontrado. Instálalo antes de continuar.${NC}"
    exit 1
  fi
}

check_cmd docker
check_cmd docker-compose 2>/dev/null || check_cmd "docker compose"

echo -e "${GREEN}✓ Docker detectado: $(docker --version)${NC}"

# ── Subir servicios ────────────────────────────────────────────────────
echo ""
echo -e "${CYAN}▶  Construyendo e iniciando todos los servicios...${NC}"
echo "   (primera vez puede tardar 3-5 min mientras se descargan imágenes)"
echo ""

if command -v docker-compose &>/dev/null; then
  COMPOSE="docker-compose"
else
  COMPOSE="docker compose"
fi

$COMPOSE up --build -d

echo ""
echo -e "${GREEN}══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅  EcoBogotá levantado exitosamente!${NC}"
echo -e "${GREEN}══════════════════════════════════════════════════════${NC}"
echo ""
echo -e "  ${CYAN}Frontend (UI):${NC}      http://localhost:3000"
echo -e "  ${CYAN}API Gateway:${NC}        http://localhost:8080"
echo -e "  ${CYAN}Auth Service:${NC}       http://localhost:3001"
echo -e "  ${CYAN}Report Service:${NC}     http://localhost:3002"
echo -e "  ${CYAN}Analytics Service:${NC}  http://localhost:3004"
echo -e "  ${CYAN}Kafka:${NC}              localhost:9092"
echo ""
echo -e "  ${YELLOW}🔑 Credenciales demo:${NC}"
echo -e "     Email:    cualquier@correo.com"
echo -e "     Password: cualquier contraseña"
echo ""
echo -e "  ${YELLOW}📋 Comandos útiles:${NC}"
echo -e "     Ver logs:      docker-compose logs -f"
echo -e "     Detener:       docker-compose down"
echo -e "     Borrar todo:   docker-compose down -v"
echo ""
