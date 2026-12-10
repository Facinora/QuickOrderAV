"""Verificação manual de força dos oráculos (mutation testing artesanal):
aplica uma alteração indevida (mutante) em uma cópia de src/ e verifica se algum teste falha."""
import shutil, subprocess, tempfile, os, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MUTANTES = [
 ("M1 desconto premium 10% -> 15%", "src/calculo.js", "DESCONTO_PREMIUM = 0.10", "DESCONTO_PREMIUM = 0.15"),
 ("M2 descontos cumulativos (soma em vez de máximo)", "src/calculo.js", "return Math.max(premium, doCupom);", "return premium + doCupom;"),
 ("M3 frete expresso 25 -> 20", "src/calculo.js", "FRETE_EXPRESSO = 25", "FRETE_EXPRESSO = 20"),
 ("M4 aceita preço zero (> 0 vira >= 0)", "src/validacao.js", "v > 0;", "v >= 0;"),
 ("M5 remove o arredondamento", "src/calculo.js", "return Math.round(Number(valor.toPrecision(12)) * 100) / 100;", "return valor;"),
 ("M6 repositório devolve referência (sem cópia)", "src/repositorio.js", "listar() { return structuredClone(pedidos); }", "listar() { return pedidos; }"),
 ("M7 desconto também incide sobre o frete", "src/calculo.js", "const total = subtotal - subtotal * taxa + obterFrete(expresso);", "const total = (subtotal + obterFrete(expresso)) * (1 - taxa);"),
 ("M8 pedido vazio passa a ser aceito", "src/validacao.js", "if (itens.length === 0) throw", "if (false) throw"),
 ("M9 cupom BLACK20 passa a 25%", "src/calculo.js", "BLACK20: 0.20", "BLACK20: 0.25"),
]
res = []
for nome, arq, a, b in MUTANTES:
    tmp = tempfile.mkdtemp()
    for d in ("src", "test"): shutil.copytree(os.path.join(RAIZ, d), os.path.join(tmp, d))
    for f in ("package.json", "vitest.config.js"): shutil.copy(os.path.join(RAIZ, f), tmp)
    os.symlink(os.path.join(RAIZ, "node_modules"), os.path.join(tmp, "node_modules"))
    p = os.path.join(tmp, arq); s = open(p, encoding="utf-8").read()
    assert a in s, nome
    open(p, "w", encoding="utf-8").write(s.replace(a, b))
    r = subprocess.run(["npx", "vitest", "run"], cwd=tmp, capture_output=True, text=True)
    falhas = [l for l in (r.stdout + r.stderr).splitlines() if "Tests " in l and "failed" in l]
    res.append((nome, r.returncode != 0, falhas[0].strip() if falhas else "todos passaram"))
    shutil.rmtree(tmp)
mortos = sum(1 for _, k, _ in res if k)
for nome, k, info in res: print(f"{'DETECTADO ' if k else 'SOBREVIVEU '} {nome:55s} {info}")
print(f"\nMutantes detectados: {mortos}/{len(res)}")
