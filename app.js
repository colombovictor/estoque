let produtos = JSON.parse(localStorage.getItem("produtos")) || [];
if(localStorage.getItem("logado") !== "true"){
    window.location.href = "login.html";
}
function salvarStorage() {
    localStorage.setItem("produtos", JSON.stringify(produtos));
}

function adicionarProduto() {

    const nome = document.getElementById("nome").value;
    const categoria = document.getElementById("categoria").value;
    const fornecedor = document.getElementById("fornecedor").value;
    const quantidade = Number(document.getElementById("quantidade").value);
    const minimo = Number(document.getElementById("minimo").value);

    if (nome.trim() === "") {
        alert("Informe o nome do produto");
        return;
    }

    const produto = {
        id: Date.now(),
        nome,
        categoria,
        fornecedor,
        quantidade,
        minimo
    };

    produtos.push(produto);

    salvarStorage();
    listarProdutos();

    document.getElementById("nome").value = "";
    document.getElementById("categoria").value = "";
    document.getElementById("fornecedor").value = "";
    document.getElementById("quantidade").value = "";
    document.getElementById("minimo").value = "";
}

function listarProdutos() {

    const lista = document.getElementById("listaProdutos");

    lista.innerHTML = "";

    produtos.forEach(produto => {

        let classe = "";

        if (produto.quantidade <= produto.minimo) {
            classe = "baixo";
        }

        lista.innerHTML += `
        <tr class="${classe}">
            <td>${produto.nome}</td>
            <td>${produto.categoria}</td>
            <td>${produto.fornecedor}</td>
            <td>${produto.quantidade}</td>
            <td>${produto.minimo}</td>

            <td>
                <button
                    class="btn-add"
                    onclick="entrada(${produto.id})">
                    +
                </button>

                <button
                    class="btn-remove"
                    onclick="saida(${produto.id})">
                    -
                </button>

                <button
                    class="btn-danger"
                    onclick="excluir(${produto.id})">
                    Excluir
                </button>
            </td>
        </tr>
        `;
    });
}

function entrada(id) {

    const qtd = Number(prompt("Quantidade de entrada"));

    if (!qtd || qtd <= 0) return;

    const produto = produtos.find(p => p.id === id);

    if (!produto) return;

    produto.quantidade += qtd;

    salvarStorage();
    listarProdutos();
}

function saida(id) {

    const qtd = Number(prompt("Quantidade de saída"));

    if (!qtd || qtd <= 0) return;

    const produto = produtos.find(p => p.id === id);

    if (!produto) return;

    if (qtd > produto.quantidade) {
        alert("Estoque insuficiente");
        return;
    }

    produto.quantidade -= qtd;

    salvarStorage();
    listarProdutos();
}

function excluir(id) {

    if (confirm("Deseja excluir este produto?")) {

        produtos = produtos.filter(
            produto => produto.id !== id
        );

        salvarStorage();
        listarProdutos();
    }
}


let grafico = null;

function atualizarDashboard(){

    document.getElementById("totalProdutos")
    .textContent = produtos.length;

    const totalEstoque =
    produtos.reduce(
        (total,p) => total + p.quantidade,
        0
    );

    document.getElementById("totalEstoque")
    .textContent = totalEstoque;

    const estoqueBaixo =
    produtos.filter(
        p => p.quantidade <= p.minimo
    ).length;

    document.getElementById("estoqueBaixo")
    .textContent = estoqueBaixo;

    gerarGrafico();
}

function gerarGrafico(){

    const ctx =
    document.getElementById("graficoEstoque");

    const nomes =
    produtos.map(
        p => p.nome
    );

    const quantidades =
    produtos.map(
        p => p.quantidade
    );

    if(grafico){
        grafico.destroy();
    }

    grafico = new Chart(ctx,{
        type:"bar",
        data:{
            labels:nomes,
            datasets:[
            {
                label:"Quantidade em Estoque",
                data:quantidades,
                borderWidth:1
            }]
        },
        options:{
            responsive:true,
            scales:{
                y:{
                    beginAtZero:true
                }
            }
        }
    });
    
}
function exportarExcel() {

    if(produtos.length === 0){
        alert("Não há produtos cadastrados.");
        return;
    }

    const dados = produtos.map(produto => ({
        Produto: produto.nome,
        Categoria: produto.categoria,
        Fornecedor: produto.fornecedor,
        Estoque: produto.quantidade,
        Estoque_Minimo: produto.minimo
    }));

    const planilha =
    XLSX.utils.json_to_sheet(dados);

    const workbook =
    XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        planilha,
        "Estoque"
    );

    XLSX.writeFile(
        workbook,
        "controle_estoque.xlsx"
    );
  }

listarProdutos();
atualizarDashboard();
exportarExcel();