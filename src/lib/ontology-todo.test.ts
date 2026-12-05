import { describe, expect, it } from 'vitest';
import { defineOntologyPackage, groupOntologyTodos, toOntologyTodo } from './ontology-todo.ts';

describe('ontology TODO packages', () => {
    it('groups leaf references by authored package identity', () => {
        const first = defineOntologyPackage({
            id: 'shared',
            description: 'Shared change',
            changes: [{ dimension: 'Area', entities: ['A'] }]
        });
        const second = defineOntologyPackage({
            id: 'separate',
            description: 'Separate change',
            changes: [{ dimension: 'Scope', entities: ['B'] }]
        });
        const todos = [
            toOntologyTodo('X.1', 'First', first, 'First leaf'),
            toOntologyTodo('Y.1', 'Second', second, 'Second leaf'),
            toOntologyTodo('X.2', 'Third', first, 'Third leaf')
        ];

        expect(groupOntologyTodos(todos)).toEqual([
            { ontology: first, todos: [todos[0], todos[2]] },
            { ontology: second, todos: [todos[1]] }
        ]);
    });
});
