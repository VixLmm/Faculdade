package modelo;

/**
 * Classe base (abstrata) de todos os itens do inventário.
 * Subclasses: Arma, Armadura e Pocao.
 */
public abstract class Item {

    public static final int TAMANHO_MAXIMO_NOME = 40;

    private final int id;
    private String nome;
    private double peso;
    private int valor;
    private boolean raro;

    protected Item(int id, String nome, double peso, int valor) {
        this.id = id;
        setNome(nome);
        setPeso(peso);
        setValor(valor);
    }

    public int getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("O nome não pode ser vazio.");
        }
        String limpo = nome.trim();
        if (limpo.length() > TAMANHO_MAXIMO_NOME) {
            throw new IllegalArgumentException("O nome pode ter no máximo " + TAMANHO_MAXIMO_NOME + " caracteres.");
        }
        // ';' separa os campos do arquivo CSV; quebra de linha quebraria o registro.
        if (limpo.indexOf(';') >= 0 || limpo.indexOf('\n') >= 0 || limpo.indexOf('\r') >= 0) {
            throw new IllegalArgumentException("O nome não pode conter ponto e vírgula (;) nem quebra de linha.");
        }
        this.nome = limpo;
    }

    public double getPeso() {
        return peso;
    }

    public void setPeso(double peso) {
        if (Double.isNaN(peso) || Double.isInfinite(peso) || peso < 0) {
            throw new IllegalArgumentException("O peso deve ser um número maior ou igual a zero.");
        }
        this.peso = peso;
    }

    public int getValor() {
        return valor;
    }

    public void setValor(int valor) {
        if (valor < 0) {
            throw new IllegalArgumentException("O valor não pode ser negativo.");
        }
        this.valor = valor;
    }

    public boolean isRaro() {
        return raro;
    }

    public void setRaro(boolean raro) {
        this.raro = raro;
    }

    /** Tipo do item (Arma, Armadura ou Poção). */
    public abstract TipoItem getTipo();

    /** Descrição do atributo específico do subtipo (ex.: "Dano: 12"). */
    public abstract String getDetalhe();

    /** Valor atual do atributo específico (dano, defesa ou cura). */
    public abstract int getAtributo();

    /** Altera o atributo específico, com a validação própria do subtipo. */
    public abstract void setAtributo(int atributo);
}
