# Reporte — CyberStrike

**Ejercicio:** `cyberstrike-2.html` — Simulador educativo de pentesting y defensa
**Escenario:** Red Corporativa Mediana — Guatemala, S.A.
**Fecha:** 2026-05-31
**Metas cumplidas:** 5 fases del kill chain + victoria del atacante · demo de bloqueo + 9 controles + victoria del defensor

---

## Modo Atacante — Kill Chain completo

### Meta 1 — Fase 1: Reconocimiento WiFi

AP WiFi comprometido (`airodump-ng` + `airocrack-ng`).

![Fase 1 completada](screenshots/cyberstrike/fase-1.png)

### Meta 2 — Fase 2: Bypass de Firewall

Firewall comprometido (`nmap -sS` + `nmap --script vuln`).

![Fase 2 completada](screenshots/cyberstrike/fase-2.png)

### Meta 3 — Fase 3: Comprometer Web Server

Web Server comprometido (`gobuster` + `sqlmap`).

![Fase 3 completada](screenshots/cyberstrike/fase-3.png)

### Meta 4 — Fase 4: Movimiento Lateral

App Server y WS-Admin comprometidos (`linpeas.sh` + `proxychains`).

![Fase 4 completada](screenshots/cyberstrike/fase-4.png)

### Meta 5 — Fase 5: Exfiltración de la Base de Datos

DB Server comprometido (`nmap -p 1433,3306` + `hydra mssql`).

![Fase 5 completada](screenshots/cyberstrike/fase-5.png)

### Meta 6 — Victoria del Atacante: "BASE DE DATOS COMPROMETIDA"

![Victoria del atacante](screenshots/cyberstrike/victoria-atacante.png)

---

## Modo Defensor — Protección de la infraestructura

### Meta 7 — Ataque bloqueado por control activo

Con WPA3 y WAF activos, el ataque al nodo protegido es neutralizado y sube el contador "ATAQUES BLOQ.".

![Ataque bloqueado](screenshots/cyberstrike/defensa-bloqueo.png)

### Meta 8 — Controles de defensa y nodos protegidos

Estado de defensa con los nodos críticos en estado PROTEGIDO (9/9 controles activos).

![Estado de defensa](screenshots/cyberstrike/defensa-controles.png)

### Meta 9 — Victoria del Defensor: "¡INFRAESTRUCTURA PROTEGIDA!"

![Victoria del defensor](screenshots/cyberstrike/victoria-defensor.png)
