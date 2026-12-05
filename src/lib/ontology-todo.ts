import type {OntologyPackage, OntologyTodo} from '../types/ml-engine.ts';

export {defineOntologyPackage, toOntologyTodo} from './dataset-permutation-builder.ts';

export interface OntologyTodoGroup {
    ontology: OntologyPackage;
    todos: OntologyTodo[];
}

/** Groups leaf references by their authored package id in first-seen order. */
export function groupOntologyTodos(todos: readonly OntologyTodo[]): OntologyTodoGroup[] {
    const groups = new Map<string, OntologyTodoGroup>();
    for (const todo of todos) {
        if (!groups.has(todo.ontology.id)) {
            groups.set(todo.ontology.id, { ontology: todo.ontology, todos: [] });
        }
        groups.get(todo.ontology.id)!.todos.push(todo);
    }
    return [...groups.values()];
}
