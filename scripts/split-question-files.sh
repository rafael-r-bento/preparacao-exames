#!/bin/bash

ARQUIVO="questions.txt"

if [ ! -f "$ARQUIVO" ]; then
    echo "Erro: arquivo $ARQUIVO não encontrado!"
    exit 1
fi

numero=0
conteudo=""

while IFS= read -r linha || [[ -n "$linha" ]]; do
    if [[ "$linha" =~ ^[[:space:]]*[0-9]+[[:space:]]*$ ]]; then
        if (( numero > 0 )); then
            printf '%s' "$conteudo" > "$(printf '%03d.txt' "$numero")"
        fi
        ((numero++))
        conteudo=""
    elif (( numero > 0)); then
        conteudo+="$linha"$'\n'
    fi
done < "$ARQUIVO"

if (( numero > 0 )); then
    printf '%s' "$conteudo" > "$(printf '%03d.txt' "$numero")"
fi

echo "$numero questões separadas com sucesso!"
