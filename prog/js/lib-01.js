const LV=['Débutant','Intermédiaire','Confirmé'];
const LN={py:'python',cpp:'c++ cpp',kt:'kotlin',js:'javascript',css:'css',html:'html',jsx:'react jsx'};
const TPL={
html:`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ma page</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
  <main>
    <h1>Bonjour Talco !</h1>
    <p>Modifiez le HTML, le CSS ou le JS : le résultat change tout de suite.</p>
    <button id="btn">Clique-moi</button>
  </main>
  <script src="script.js"></script>
</body>
</html>`,
css:`body{font-family:system-ui;display:grid;place-items:center;min-height:100vh;margin:0;background:#1b1035;color:#fff;text-align:center}
h1{font-size:3rem;margin:0 0 .5rem;background:linear-gradient(90deg,#8b5cf6,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent}
button{padding:.7rem 1.4rem;border:0;border-radius:99px;background:#ec4899;color:#fff;font-size:1rem;cursor:pointer}`,
js:`let n = 0;
const btn = document.querySelector('#btn');
btn.addEventListener('click', () => {
  n++;
  btn.textContent = 'Clics : ' + n;
});`,
rhtml:`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mon app React</title>
<style>
  body{font-family:system-ui;background:#1b1035;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0}
  button{padding:.6rem 1.2rem;border:0;border-radius:99px;background:#ec4899;color:#fff;font-size:1rem;cursor:pointer}
</style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" src="App.jsx"></script>
</body>
</html>`,
jsx:`const { useState } = React;

function App() {
  const [n, setN] = useState(0);
  return (
    <div style={{ textAlign: 'center' }}>
      <h1>Bonjour React !</h1>
      <button onClick={() => setN(n + 1)}>Clics : {n}</button>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);`};
