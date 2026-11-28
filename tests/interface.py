"""Verificações de interface com Chromium e Playwright (Python)."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parents[1]
URL = os.environ.get('RAIZES_URL', 'http://localhost:8000/index.html')
resultados = []


def verificar(nome, condicao):
    resultados.append((nome, bool(condicao)))
    print(('APROVADO' if condicao else 'REPROVADO') + ' | ' + nome)


with sync_playwright() as playwright:
    opcoes = {'args': ['--no-sandbox']}
    executavel = os.environ.get('CHROMIUM_PATH')
    if executavel:
        opcoes['executable_path'] = executavel
    navegador = playwright.chromium.launch(**opcoes)
    contexto = navegador.new_context(viewport={'width': 390, 'height': 844})

    pagina = contexto.new_page()
    erros = []
    pagina.on('pageerror', lambda erro: erros.append(str(erro)))
    pagina.on('dialog', lambda dialogo: dialogo.dismiss())
    pagina.route('https://fonts.googleapis.com/**', lambda rota: rota.abort())
    pagina.route('https://fonts.gstatic.com/**', lambda rota: rota.abort())
    pagina.goto(URL)

    def abrir(rota):
        pagina.evaluate('(rota) => location.hash = rota', rota)
        pagina.wait_for_timeout(80)

    def clicar(acao, identificador=None):
        seletor = f'button[data-acao="{acao}"]'
        if identificador is not None:
            seletor += f'[data-id="{identificador}"]'
        pagina.locator(seletor).first.click()

    def contem(texto):
        return texto in pagina.locator('#conteudo').inner_text()

    def selecionar_unidade(unidade):
        pagina.locator('select[data-acao="trocar-unidade"]').select_option(unidade)

    def pagar(resultado):
        abrir('checkout')
        pagina.locator('#resultado-pagamento').select_option(resultado)
        clicar('pagar')
        pagina.wait_for_timeout(1650)

    selecionar_unidade('car')
    verificar('T01 — cardápio por unidade', not contem('Cuscuz com carne de sol') and contem('Tapioca'))
    pagina.locator('#busca-produto').fill('xyz')
    verificar('T02 — busca sem resultados', contem('Nenhum produto encontrado'))
    pagina.locator('#busca-produto').fill('')
    selecionar_unidade('rec')
    clicar('adicionar', 1)
    abrir('carrinho')
    clicar('aumentar', 1)
    verificar('T03 — quantidade e total', contem('24,00'))
    abrir('cardapio')
    selecionar_unidade('car')
    verificar('T04 — cancelar troca de unidade', pagina.locator('select[data-acao="trocar-unidade"]').input_value() == 'rec' and pagina.evaluate('estado.carrinho[1]') == 2)
    abrir('carrinho')
    pagina.locator('#codigo-cupom').fill('SABOR10')
    clicar('aplicar-cupom')
    verificar('T05 — cupom válido', contem('21,60'))
    clicar('diminuir', 1)
    verificar('T06 — cupom abaixo do mínimo', contem('exige pedido') and pagina.locator('a[aria-disabled="true"]').count() == 1)
    clicar('remover-beneficio')
    pagar('ok')
    verificar('T07 — pagamento aprovado', contem('RN-1001') and pagina.evaluate('Object.keys(estado.carrinho).length') == 0)
    abrir('cardapio')
    clicar('adicionar', 1)
    pagar('no')
    verificar('T08 — recusa preserva carrinho', contem('Pagamento recusado') and pagina.evaluate('estado.carrinho[1]') == 1)
    pagar('err')
    verificar('T09 — falha sem novo pedido', contem('não respondeu') and pagina.evaluate('estado.pedidos.length') == 1)
    abrir('checkout')
    pagina.locator('#resultado-pagamento').select_option('ok')
    pagina.evaluate('realizarPagamento(); realizarPagamento()')
    pagina.wait_for_timeout(1650)
    verificar('T09b — bloqueio de pagamento duplicado', pagina.evaluate('estado.pedidos.length') == 2)
    abrir('conta')
    pagina.locator('#nome-cadastro').fill('Pessoa Teste')
    pagina.locator('#email-cadastro').fill('teste@example.invalid')
    clicar('cadastrar')
    bloqueou = contem('marque o consentimento')
    pagina.locator('#aceite-cadastro').check()
    clicar('cadastrar')
    verificar('T10 — consentimento obrigatório e marketing opcional', bloqueou and pagina.locator('#preferencia-promocoes').count() == 1 and not pagina.locator('#preferencia-promocoes').is_checked())
    abrir('cardapio')
    clicar('adicionar', 1)
    pagar('ok')
    abrir('operacao')
    clicar('trocar-perfil', 'cozinha')
    clicar('avancar-pedido', 'RN-1003')
    clicar('avancar-pedido', 'RN-1003')
    clicar('trocar-perfil', 'atendente')
    clicar('avancar-pedido', 'RN-1003')
    clicar('trocar-perfil', 'gerente')
    verificar('T11 — cozinha, retirada e crédito de pontos', pagina.evaluate('estado.usuario.pontos') == 12 and contem('Retirados: 1'))
    abrir('conta')
    pagina.locator('#preferencia-promocoes').check()
    pagina.locator('#preferencia-promocoes').uncheck()
    verificar('X01 — revogar marketing', not pagina.evaluate('estado.usuario.marketing'))
    clicar('excluir-conta')
    abrir('login')
    pagina.locator('#email-login').fill('teste@example.invalid')
    clicar('entrar')
    verificar('X02 — conta excluída', contem('Conta não encontrada'))
    pagina.locator('#email-login').fill('inexistente@example.invalid')
    clicar('entrar')
    verificar('X03 — login inexistente', contem('Conta não encontrada'))
    abrir('conta')
    pagina.locator('#nome-cadastro').fill('Teste')
    pagina.locator('#email-cadastro').fill('invalido')
    clicar('cadastrar')
    verificar('X04 — e-mail inválido', contem('formato nome@dominio.com'))

    def responsividade(canal, largura):
        pagina.set_viewport_size({'width': largura, 'height': 900})
        pagina.locator('#canal-atendimento').select_option(canal)
        rotas = ['cardapio', 'carrinho', 'checkout', 'pedido', 'conta', 'login', 'promocoes', 'operacao']
        sem_excesso = True
        for rota in rotas:
            abrir(rota)
            sem_excesso &= pagina.evaluate('document.documentElement.scrollWidth <= innerWidth')
        verificar(f'T12 — {canal}, {largura}px, 8 telas sem rolagem horizontal', sem_excesso)

    for largura in [360, 768, 1280]:
        responsividade('mobile', largura)
    for largura in [768, 1280]:
        responsividade('web', largura)
    responsividade('totem', 1024)
    abrir('cardapio')
    clicar('adicionar', 1)
    # O carrinho vazio permite encerrar sem confirmar um descarte.
    abrir('carrinho')
    clicar('remover', 1)
    clicar('encerrar-atendimento')
    verificar('T12-totem — limpeza de sessão', pagina.evaluate('estado.contas.length === 0 && estado.pedidos.length === 0 && localStorage.getItem("rn:v1") === null') and pagina.locator('nav a[href="#operacao"]').count() == 0)
    abrir('cardapio')
    botao = pagina.locator('button[data-acao="adicionar"]').first
    botao.focus()
    pagina.keyboard.press('Enter')
    verificar('X05 — adicionar pelo teclado', pagina.evaluate('Object.keys(estado.carrinho).length') == 1)
    outra = contexto.new_page()
    outra.add_init_script('Object.defineProperty(window, "localStorage", {get(){throw new Error("bloqueado")}})')
    outra.goto(URL)
    verificar('X06 — armazenamento bloqueado', outra.locator('button[data-acao="adicionar"]').count() > 0)
    verificar('Sem erros JavaScript durante os fluxos', not erros)
    navegador.close()

print(f'\nTotal: {len(resultados)} | Aprovados: {sum(ok for _, ok in resultados)} | Reprovados: {sum(not ok for _, ok in resultados)}')
if not all(ok for _, ok in resultados):
    raise SystemExit(1)
