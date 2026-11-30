package modelo;

/**
 * Tipos de item existentes. Centraliza o texto exibido na tela e a criação
 * do objeto correto (usado pela GUI e pela leitura do arquivo).
 */
public enum TipoItem {
    ARMA("Arma", "Dano"),
    ARMADURA("Armadura", "Defesa"),
    POCAO("Poção", "Cura (HP)");

    private final String rotulo;
    private final String rotuloAtributo;

    TipoItem(String rotulo, String rotuloAtributo) {
        this.rotulo = rotulo;
        this.rotuloAtributo = rotuloAtributo;
    }

    public String getRotuloAtributo() {
        return rotuloAtributo;
    }

    /** Cria o item do subtipo correspondente. Lança IllegalArgumentException se algum dado for inválido. */
    public Item criar(int id, String nome, double peso, int valor, int atributo, boolean raro) {
        Item item = switch (this) {
            case ARMA -> new Arma(id, nome, peso, valor, atributo);
            case ARMADURA -> new Armadura(id, nome, peso, valor, atributo);
            case POCAO -> new Pocao(id, nome, peso, valor, atributo);
        };
        item.setRaro(raro);
        return item;
    }

    /** Usado pelo JComboBox para mostrar o nome do tipo. */
    @Override
    public String toString() {
        return rotulo;
    }
}
