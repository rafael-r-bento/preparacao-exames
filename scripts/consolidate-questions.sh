#!/bin/bash

PASTA="./"
SAIDA="consolidado.txt"

> "$SAIDA"

for arquivo in $(find "$PASTA" -maxdepth 1 -type f -name "*.txt" ! -name "$SAIDA" | sort -V); do
    nome=$(basename "$arquivo" .txt)

    {
        echo "$nome"
        echo "==="
        cat "$arquivo"
        echo
        echo
    } >> "$SAIDA"
done

echo "Consolidação concluída: $SAIDA"
