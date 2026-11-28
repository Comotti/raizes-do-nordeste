// Simula o serviço externo de pagamento.
// O sistema só pede a cobrança e espera a resposta; quem processa é outro serviço.
// "ok"  -> aprovado (resolve true)
// "no"  -> recusado (resolve false)
// "err" -> o serviço não respondeu (rejeita a promessa)
function solicitarPagamento(resultado) {
  return new Promise((resolver, rejeitar) => {
    setTimeout(() => {
      if (resultado === 'err') rejeitar(new Error('timeout'));
      else resolver(resultado === 'ok');
    }, 1500);
  });
}
