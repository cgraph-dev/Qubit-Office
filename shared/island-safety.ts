// A final guard for common pasted identifiers. Never send these to a worker.
export function privateDetails(text:string) {
  return /\b(?:\d[ -]?){13,19}\b|\b(?:cvv2?|cvc2?|passport|passaporte|pasaporte|passeport|cpf|cnp|ssn|iban|identity number|id number|documento de identidade)\s*(?:[:=#-]|\bis\b)?\s*[a-z]{0,3}\d{3}/i.test(text);
}

export function needsConfirmation(text:string) {
  text=text.replace(/\b(?:publish nothing|do not publish|não publique nada|no publiques nada|ne publiez rien)\b/gi,'');
  return /\b(?:buy|pay|purchase|publish|post publicly|verify identity|identity verification|comprar?|pagar?|publicar?|publique|verificar identidade|verificar identidad|acheter|payer|publier|vérifier l.identité)\b/i.test(text);
}
