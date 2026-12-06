# Amigo Secreto — Natal em família

Site estático de amigo secreto com cartões que viram, sorteio no navegador e links prontos para enviar no WhatsApp.

**Nenhum nome vem preenchido.** A lista começa vazia; cada organizador digita os nomes que quiser. Nenhum dado de família fica no código, no repositório ou no servidor.

## O que ele faz

- Sorteia sem ninguém tirar a si mesmo (parceiros podem se tirar, se o organizador quiser).
- Mostra o resultado em cartões 3D: a frente leva o nome de quem recebe, o verso revela quem saiu.
- Entrega **um link por pessoa** e **um link por casal** quando dois nomes são unidos.
- Monta a mensagem do WhatsApp já com o link certo, no privado.
- Salva o sorteio no navegador do organizador para não perder os links ao recarregar.
- Não tem backend: a lista de convidados fica no navegador e cada segredo viaja dentro do próprio link.
- Faz o sorteio no próprio aparelho; nada é enviado para um servidor.

## Como usar

1. Abra o site.
2. Adicione os nomes (mínimo de 3 pessoas).
3. Se algum casal for dividir o mesmo link, una os dois nomes em **Casais que dividem o link**. Quem tiver links separados é só deixar como pessoa.
4. Clique em **Fazer o sorteio**.
5. Em cada linha, clique em **WhatsApp** para abrir a conversa com a mensagem pronta — envie no privado, não no grupo.
6. Se precisar reenviar, use **Copiar** ou **Abrir cartão**. **Copiar todos os links** serve para guardar todos de uma vez.

## Privacidade e segurança

- O conteúdo de cada cartão (quem recebe → quem tirou) vai **criptografado com AES-GCM** no fragmento `#` do link, em base64url. O fragmento não é enviado a servidor nenhum.
- O token é autenticado: se o link chegar cortado ou alterado, o site mostra uma mensagem amigável em vez de abrir um cartão errado.
- Cada link contém **apenas o grupo que o recebe** (uma pessoa ou um casal).
- A chave de leitura faz parte do app estático. Isso esconde os nomes de olhares casuais e impede adulteração, mas **não é controle de acesso forte**: quem tiver o link consegue abrir o cartão. Por isso, envie no privado.
- Sortear de novo gera um novo conjunto de links. Os links antigos continuam funcionando: eles carregam o sorteio anterior dentro deles. Se refizer o sorteio, envie só o conjunto novo.
- O site é público, mas está com `noindex, nofollow`. O sorteio em si nunca é enviado nem salvo em servidor.
- A primeira versão do app tinha uma lista de exemplo embutida. Na versão atual, a chave de armazenamento mudou para `v2` e a chave antiga (`v1`) é apagada quando o site abre, para não deixar nomes salvos no navegador.

## Desenvolvimento

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # sorteio, tokens, grupos e mensagens
npm run build     # gera dist/
npm run preview   # serve dist/ em http://localhost:4173
```

Feito com Vite + React + TypeScript, sem dependências de UI. Fontes Fraunces e Inter vêm no bundle via Fontsource. Confete e partículas são canvas próprios.

## Publicação

O script `scripts/deploy.sh` cria um repositório público novo no GitHub Pages e publica duas branches: `main` (código) e `gh-pages` (site buildado). O `REPO` é obrigatório para evitar publicar no repositório errado:

```bash
REPO=seu-usuario/seu-repo ./scripts/deploy.sh
```

O deploy sempre começa um repositório Git novo em uma pasta temporária, faz um único commit e envia com `git push -f`. Assim o histórico publicado não carrega versões antigas do código.

Ao publicar, atualize também as tags `og:url` e `og:image` em `index.html` com o endereço final (elas não vêm preenchidas para não apontar para um site inexistente).
