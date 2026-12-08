# Mesa Alta — Front-end

Interface demonstrativa para gestão de cardápio e pedidos de pequenos estabelecimentos. O objetivo é deixar as tarefas do dia a dia simples, visuais e rápidas.

## Tecnologias
- React 18
- TypeScript
- Vite
- Lucide React (ícones vetoriais)
- CSS responsivo

## Executar localmente

Requisitos: Node.js 20+ e npm.

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## O que está implementado

### Acesso do restaurante
- Tela inicial de login com e-mail e senha.
- Tela de cadastro do estabelecimento com dados do responsável, contato, nome e tipo do negócio.
- Validação de campos obrigatórios, tamanho mínimo da senha e confirmação de senha.
- Controle para mostrar ou ocultar a senha.
- Opção visual de manter conectado.
- Atalhos de recuperação de senha e criação de conta (ainda sem integração).
- Entrada e saída do painel em modo demonstrativo.

> **Importante:** os formulários de login e cadastro ainda não se comunicam com o Backend. O login apenas abre o painel demonstrativo. O cadastro valida os campos no navegador, mas não cria nem salva uma conta. A integração real será feita quando os endpoints de autenticação e registro estiverem prontos.

### Visão geral
- Resumo demonstrativo do movimento do dia.
- Pedidos recentes e atalhos para tarefas frequentes.
- Ações rápidas para registrar pedido, adicionar produto, visualizar a loja e abrir configurações.
- Controle geral para abrir ou fechar a loja.

### Pedidos
- Busca por nome do cliente, telefone ou código do pedido.
- Filtros por etapa.
- Detalhes do pedido.
- Atualização de status: aguardando, preparando, pronto, saiu para entrega, concluído ou cancelado.
- Registro manual de pedidos recebidos por telefone, balcão ou WhatsApp (fluxo demonstrativo com um produto por pedido).

### Cardápio
- Busca e filtros por categoria.
- Cadastro e edição de produtos.
- Criação de categorias.
- Pausar e reativar produtos com ação direta.
- Exclusão de produtos com confirmação.

### Minha loja
- Controle para abrir e fechar a loja.
- Edição do nome, endereço, descrição, entrega, retirada e taxa de entrega.
- Copiar link do cardápio.
- Prévia do cardápio público com sacola demonstrativa.
- Ajuda rápida com atalhos para as principais áreas.

## Dados e integração

Os dados desta versão são locais e demonstrativos. As alterações ficam no estado da interface e são perdidas ao atualizar a página. A prévia do cardápio e a sacola não enviam pedidos reais. A integração com a API do Backend (autenticação, produtos, categorias, pedidos, configurações da loja, persistência e notificações) deve ser feita quando os contratos e endpoints estiverem prontos. Nenhum endpoint é chamado nesta versão.
