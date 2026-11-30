# PUKKA · protótipo de nuvem com Supabase

Este protótipo mantém o PUKKA estático e offline no GitHub Pages, mas acrescenta
uma conta na nuvem para guardar uma cópia dos dados e sincronizar entre
dispositivos.

O que **não** muda:

- O PIN de entrada continua local (protege o acesso no dispositivo).
- Os dados continuam guardados no `localStorage`; a nuvem é uma cópia.
- Sem internet ou sem conta, a app funciona como antes.

O que muda com a conta:

- Login real com email e senha (gerido pelo Supabase Auth).
- Uma cópia dos dados fica na tabela `pukka_dados`, protegida por RLS.
- Ao entrar noutro dispositivo com a mesma conta, os dados podem ser
  descarregados da nuvem.

## 1. Criar o projeto

1. Crie uma conta e um projeto em <https://supabase.com>.
2. Abra **SQL Editor**, cole o conteúdo de `supabase-schema.sql` e execute.
3. Em **Authentication → Providers → Email**, escolha se quer confirmação de
   email. Para testar rápido, desative `Confirm email`.
4. Em **Authentication → URL Configuration**, defina o *Site URL* para
   `https://promes101.github.io/pukka/` (ou o seu domínio).
5. Em **Project Settings → API**, copie:
   - `Project URL`
   - chave `anon public`

## 2. Configurar o site

Edite `pukka/config.js`:

```js
window.PUKKA_NUVEM_CONFIG = {
    url: "https://SEU-PROJETO.supabase.co",
    anonKey: "eyJ...",
};
```

A chave `anon` é pública por design (é usada no navegador). O RLS garante que
cada utilizador só acede à própria linha. **Nunca** use a chave `service_role`
no site.

Se alterar `config.js` depois de publicado, o service worker tenta sempre a
rede primeiro para esse ficheiro; ainda assim, pode ser preciso recarregar duas
vezes.

## 3. Como usar

1. Abra o PUKKA e crie/entre com o PIN local.
2. No cartão **Nuvem · Supabase**, crie conta ou entre com email e senha.
3. Na primeira ligação:
   - se a nuvem estiver vazia, os dados locais são enviados;
   - se o dispositivo estiver vazio, os dados da nuvem são descarregados;
   - se ambos tiverem dados, a app pergunta o que manter.
4. Depois disso, cada alteração é enviada automaticamente (com um pequeno
   atraso). Também há botões para enviar ou descarregar manualmente.
5. Noutro dispositivo, instale/abra o PUKKA, crie um PIN local e entre com a
   mesma conta; escolha descarregar os dados da nuvem.

## Limites deste protótipo

- Sincronização **last-write-wins** do bloco inteiro: não faz merge de registos.
  Dois dispositivos a editar ao mesmo tempo podem sobrepor-se.
- O PIN local não é enviado para a nuvem; é apenas um bloqueio de ecrã.
- Quem tiver a chave `anon` consegue tentar autenticação, mas o RLS impede ler
  dados de outras contas. Proteja a conta com uma senha forte.
- A biblioteca do Supabase é carregada de um CDN quando a nuvem é usada pela
  primeira vez; sem internet, a nuvem fica indisponível mas o resto funciona.
- Para produção: limites de tentativas, confirmação de email obrigatória,
  política de privacidade e revisão das políticas RLS.
