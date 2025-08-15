import { useState, useEffect, useMemo, useCallback } from 'react';
import {
	ref,
	onValue,
	push,
	update,
	remove,
	query,
	orderByChild,
} from 'firebase/database';
import { db } from './firebase';
import styles from './index.module.css';

export const App = () => {
	const [todos, setTodos] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [newTodo, setNewTodo] = useState('');
	const [searchTerm, setSearchTerm] = useState('');
	const [sortAlphabetical, setSortAlphabetical] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [editText, setEditText] = useState('');

	const todosRef = useMemo(() => ref(db, 'todos'), []);

	const handleSnapshot = useCallback((snapshot) => {
		try {
			if (!snapshot.exists()) {
				setTodos([]);
				setLoading(false);
				return;
			}

			const loadedTodos = [];
			snapshot.forEach((childSnapshot) => {
				loadedTodos.push({
					id: childSnapshot.key,
					...childSnapshot.val(),
				});
			});

			setTodos(loadedTodos);
			setLoading(false);
		} catch (err) {
			setError(err.message);
			setLoading(false);
		}
	}, []);

	const handleError = useCallback((error) => {
		setError('Ошибка подключения: ' + error.message);
		setLoading(false);
	}, []);

	useEffect(() => {
		const dbQuery = sortAlphabetical
			? query(todosRef, orderByChild('title'))
			: todosRef;

		const unsubscribe = onValue(dbQuery, handleSnapshot, handleError);

		const timeout = setTimeout(() => {
			if (loading) {
				setError('Превышено время ожидания загрузки данных');
				setLoading(false);
			}
		}, 10000);

		return () => {
			clearTimeout(timeout);
			unsubscribe();
		};
	}, [sortAlphabetical, todosRef, handleSnapshot, handleError, loading]);

	const addTodo = async () => {
		if (!newTodo.trim()) return;

		try {
			await push(todosRef, {
				title: newTodo,
				completed: false,
			});
			setNewTodo('');
			setError(null);
		} catch (err) {
			setError(err.message);
		}
	};

	const updateTodo = async (id, updates) => {
		try {
			await update(ref(db, `todos/${id}`), updates);
			setError(null);
		} catch (err) {
			setError(err.message);
		}
	};

	const deleteTodo = async (id) => {
		try {
			await remove(ref(db, `todos/${id}`));
			setError(null);
		} catch (err) {
			setError(err.message);
		}
	};

	const toggleComplete = (id) => {
		const todo = todos.find((terminator) => terminator.id === id);
		updateTodo(id, { completed: !todo.completed });
	};

	const startEditing = (id, title) => {
		setEditingId(id);
		setEditText(title);
	};

	const saveEditing = (id) => {
		if (!editText.trim()) {
			cancelEditing();
			return;
		}
		updateTodo(id, { title: editText });
		cancelEditing();
	};

	const cancelEditing = () => {
		setEditingId(null);
		setEditText('');
	};

	const filteredTodos = searchTerm
		? todos.filter((todo) =>
				todo.title.toLowerCase().includes(searchTerm.toLowerCase()),
			)
		: todos;

	if (loading) return <div className={styles.loading}>Загрузка...</div>;
	if (error)
		return (
			<div className={styles.error}>
				Ошибка: {error}
				<button onClick={() => setError(null)}>Закрыть</button>
			</div>
		);

	return (
		<div className={styles.app}>
			<h1>Список дел (Firebase)</h1>

			<div className={styles.controls}>
				<input
					type="text"
					placeholder="Добавить новое дело..."
					value={newTodo}
					onChange={(event) => setNewTodo(event.target.value)}
					onKeyPress={(event) => event.key === 'Enter' && addTodo()}
				/>
				<button onClick={addTodo}>Добавить</button>
			</div>

			<div className={styles.searchSort}>
				<input
					type="text"
					placeholder="Поиск дел..."
					value={searchTerm}
					onChange={(event) => setSearchTerm(event.target.value)}
				/>
				<button
					onClick={() => setSortAlphabetical(!sortAlphabetical)}
					className={sortAlphabetical ? styles.activeSort : ''}
				>
					{sortAlphabetical ? 'Отменить сортировку' : 'Сортировать по алфавиту'}
				</button>
			</div>

			<div className={styles.todosContainer}>
				{filteredTodos.length === 0 ? (
					<div className={styles.noTodos}>
						{searchTerm ? 'Ничего не найдено' : 'Нет дел для отображения'}
					</div>
				) : (
					filteredTodos.map((todo) => (
						<div
							key={todo.id}
							className={`${styles.todoItem} ${
								todo.completed ? styles.completed : ''
							}`}
						>
							<input
								type="checkbox"
								checked={todo.completed}
								onChange={() => toggleComplete(todo.id)}
								className={styles.checkbox}
							/>

							{editingId === todo.id ? (
								<input
									type="text"
									value={editText}
									onChange={(event) => setEditText(event.target.value)}
									onBlur={() => saveEditing(todo.id)}
									onKeyPress={(event) =>
										event.key === 'Enter' && saveEditing(todo.id)
									}
									autoFocus
									className={styles.editInput}
								/>
							) : (
								<span
									onDoubleClick={() =>
										startEditing(todo.id, todo.title)
									}
									className={styles.todoText}
								>
									{todo.title}
								</span>
							)}

							<div className={styles.actions}>
								{editingId === todo.id ? (
									<button
										onClick={cancelEditing}
										className={styles.cancelBtn}
									>
										Отмена
									</button>
								) : (
									<button
										onClick={() => deleteTodo(todo.id)}
										className={styles.deleteBtn}
									>
										Удалить
									</button>
								)}
							</div>
						</div>
					))
				)}
			</div>
		</div>
	);
};
