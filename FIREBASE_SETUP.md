# Configuração do Firebase

Este guia explica como configurar o Firebase para o aplicativo Dispo.

## 1. Criar Projeto no Firebase Console

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto" ou "Create a project"
3. Digite o nome do projeto (ex: "Dispo App")
4. Desabilite o Google Analytics se não precisar
5. Clique em "Criar projeto"

## 2. Adicionar Aplicativo Web ao Projeto

1. No painel do projeto, clique no ícone **Web** (`</>`)
2. Digite um apelido para o app (ex: "Dispo Web")
3. **NÃO** marque "Firebase Hosting"
4. Clique em "Registrar app"
5. Você verá um código JavaScript com as configurações

## 3. Copiar Credenciais

Copie os valores do objeto `firebaseConfig`:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123",
};
```

## 4. Adicionar Credenciais ao Projeto

1. Abra o arquivo `firebase/config.ts`
2. Substitua os valores de placeholder pelas suas credenciais:

```typescript
const firebaseConfig = {
  apiKey: "SUA_API_KEY_AQUI",
  authDomain: "SEU_AUTH_DOMAIN_AQUI",
  projectId: "SEU_PROJECT_ID_AQUI",
  storageBucket: "SEU_STORAGE_BUCKET_AQUI",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID_AQUI",
  appId: "SEU_APP_ID_AQUI",
};
```

## 5. Ativar Authentication

1. No Firebase Console, vá em **Build > Authentication**
2. Clique em "Get started"
3. Em "Sign-in method", clique em "Email/Password"
4. **Ative** a opção "Email/Password"
5. Clique em "Save"

## 6. Criar Banco de Dados Firestore

1. No Firebase Console, vá em **Build > Firestore Database**
2. Clique em "Create database"
3. Selecione o modo de produção (Production mode)
4. Escolha a localização mais próxima (ex: southamerica-east1 para Brasil)
5. Clique em "Enable"

## 7. Configurar Regras de Segurança do Firestore

No Firestore, vá em **Rules** e substitua as regras padrão por:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    // Regra para usuários autenticados
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Estas regras garantem que:

- Apenas usuários autenticados podem acessar dados
- Cada usuário só pode ler/escrever seus próprios dados

## 8. Testar a Configuração

1. Execute o app: `yarn start`
2. Registre um novo usuário
3. Faça login
4. Verifique no Firebase Console se:
   - O usuário aparece em **Authentication > Users**
   - Os dados aparecem em **Firestore Database**

## Estrutura de Dados no Firestore

O app cria a seguinte estrutura:

```
users/
  {userId}/
    - name, email, etc (documento raiz do usuário)

    settings/
      preferences/
        - energyGoal, notificationsEnabled, etc

      theme/
        - mode (light/dark)

    energyEntries/
      {entryId}/
        - date, period, score, comment, timestamp

    habits/
      {date}/
        - hydration, mealQuality, movement, focusBlock

    reminders/
      {reminderId}/
        - text, completed
```

## Troubleshooting

### Erro: "Firebase: Error (auth/invalid-api-key)"

- Verifique se copiou corretamente a `apiKey`

### Erro: "Firebase: Error (auth/project-not-found)"

- Verifique se o `projectId` está correto

### Dados não aparecem no Firestore

- Verifique se as regras de segurança estão configuradas
- Verifique se o usuário está autenticado
- Veja os erros no console

### Erro de permissão ao salvar dados

- Verifique as regras de segurança do Firestore
- Certifique-se de que o usuário está autenticado

## Documentação Oficial

- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication](https://firebase.google.com/docs/auth)
- [Cloud Firestore](https://firebase.google.com/docs/firestore)
- [Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
