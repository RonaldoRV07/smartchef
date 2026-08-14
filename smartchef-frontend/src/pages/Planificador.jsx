import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Edit, Save, Plus, Trash2, X, Image as ImageIcon } from 'lucide-react';
import Header from '../components/Header';
import html2canvas from 'html2canvas';
import '../styles/Planificador.css';

// --- Datos Iniciales ---
const defaultWeeklyPlan = [
    { day: 'Lunes', breakfast: 'Jugo de fruta', lunch: 'Ensalada de pollo', dinner: 'Tallarines rojos' },
    { day: 'Martes', breakfast: 'Pan con palta', lunch: 'Sopa de leche', dinner: 'Pollo al horno' },
    { day: 'Miércoles', breakfast: 'Yogurt con granola', lunch: 'Arroz con pollo', dinner: 'Aguadito' },
    { day: 'Jueves', breakfast: 'Huevos revueltos', lunch: 'Sopa de carne', dinner: 'Locro' },
    { day: 'Viernes', breakfast: 'Café con leche', lunch: 'Ceviche de pescado', dinner: 'Pescado frito' },
    { day: 'Sábado', breakfast: 'Tamal con café', lunch: 'Lomo Saltado', dinner: 'Hamburguesas' },
    { day: 'Domingo', breakfast: 'Pan con Chicharrón', lunch: 'Pachamanca', dinner: 'Pachamanca' },
];

const defaultShoppingList = {
    Frutas: ['Plátano', 'Fresas', 'Palta'],
    Verduras: ['Tomate', 'Lechuga'],
    Proteínas: ['Pollo', 'Pescado', 'Carne'],
    Lácteos: ['Yogurt', 'Queso'],
    Carbohidratos: ['Granola', 'Papas', 'Tallarines'],
    Condimentos: ['Sal', 'Pimienta'],
};

const formatShoppingList = (list) => {
    const formatted = {};
    for (const category in list) {
        formatted[category] = {};
        list[category].forEach(item => { 
            formatted[category][item] = { checked: false, isNew: false }; 
        });
    }
    return formatted;
};

const Planificador = () => {
    // --- ESTADOS CALENDARIO ---
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [isPopupOpen, setIsPopupOpen] = useState(false); 
    const [hoveredDate, setHoveredDate] = useState(null); 
    
    const [dayEvents, setDayEvents] = useState(() => {
        const saved = localStorage.getItem('calendarEvents');
        return saved ? JSON.parse(saved) : {};
    });
    const [eventInput, setEventInput] = useState('');

    // --- ESTADOS PLAN ---
    const [weeklyPlan, setWeeklyPlan] = useState(() => {
        const savedPlan = localStorage.getItem('weeklyMealPlan');
        return savedPlan ? JSON.parse(savedPlan) : defaultWeeklyPlan;
    });
    const [isEditingMealPlan, setIsEditingMealPlan] = useState(false);
    const [editedMealPlan, setEditedMealPlan] = useState([...weeklyPlan]);
    
    // --- ESTADOS LISTA DE COMPRAS ---
    const [shoppingList, setShoppingList] = useState(() => {
        const savedList = localStorage.getItem('shoppingList');
        return savedList ? JSON.parse(savedList) : formatShoppingList(defaultShoppingList);
    });
    const [isEditingShoppingList, setIsEditingShoppingList] = useState(false);
    const [newItemInput, setNewItemInput] = useState({ category: '', item: '' });
    const [categories] = useState(Object.keys(defaultShoppingList));

    // Exportar
    const mealPlanRef = useRef(null);
    const shoppingListRef = useRef(null);

    // --- EFECTOS ---
    useEffect(() => { localStorage.setItem('calendarEvents', JSON.stringify(dayEvents)); }, [dayEvents]);
    useEffect(() => { localStorage.setItem('weeklyMealPlan', JSON.stringify(weeklyPlan)); }, [weeklyPlan]);
    useEffect(() => { localStorage.setItem('shoppingList', JSON.stringify(shoppingList)); }, [shoppingList]);

    // --- CALENDARIO ---
    const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
    const getLastDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const generateCalendarDays = () => {
        const firstDay = getFirstDayOfMonth(currentDate);
        const daysInMonth = getLastDayOfMonth(currentDate).getDate();
        const days = [];
        const prevMonthLastDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();
        for (let i = firstDay.getDay() - 1; i >= 0; i--) days.push({ date: new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, prevMonthLastDay - i), isCurrentMonth: false, isToday: false });
        const today = new Date();
        for (let i = 1; i <= daysInMonth; i++) { const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), i); days.push({ date: d, isCurrentMonth: true, isToday: d.toDateString() === today.toDateString() }); }
        while (days.length < 42) { days.push({ date: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, days.length - daysInMonth - firstDay.getDay() + 1), isCurrentMonth: false, isToday: false }); }
        return days;
    };
    const goToPreviousMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const goToNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    const goToToday = () => { const today = new Date(); setCurrentDate(today); setSelectedDate(today); setEventInput(dayEvents[today.toDateString()] || ''); setIsPopupOpen(true); };
    const formatMonthYear = (date) => date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
    const formatDay = (date) => date.getDate();
    const handleDateSelect = (date) => { setSelectedDate(date); setEventInput(dayEvents[date.toDateString()] || ''); setIsPopupOpen(true); };
    const handleSaveEvent = () => { if (eventInput.trim()) setDayEvents(prev => ({ ...prev, [selectedDate.toDateString()]: eventInput.trim() })); else { const n = { ...dayEvents }; delete n[selectedDate.toDateString()]; setDayEvents(n); } setIsPopupOpen(false); };
    const handleDeleteEvent = () => { const n = { ...dayEvents }; delete n[selectedDate.toDateString()]; setDayEvents(n); setEventInput(''); setIsPopupOpen(false); };
    const isDateSelected = (date) => date.toDateString() === selectedDate.toDateString();
    const hasEvent = (date) => !!dayEvents[date.toDateString()];
    const getEventTitle = (date) => dayEvents[date.toDateString()];

    // --- EXPORTAR ---
    const exportAsImage = async (ref, name) => {
        if (ref.current) {
            try {
                const canvas = await html2canvas(ref.current, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
                const link = document.createElement("a");
                link.href = canvas.toDataURL("image/png");
                link.download = name;
                link.click();
            } catch (e) { console.error(e); alert("Error al exportar."); }
        }
    };

    // --- HANDLERS ---
    const handleEditMealPlan = () => { setEditedMealPlan([...weeklyPlan]); setIsEditingMealPlan(true); };
    const handleSaveMealPlan = () => { setWeeklyPlan([...editedMealPlan]); setIsEditingMealPlan(false); };
    const handleCancelMealPlan = () => { setEditedMealPlan([...weeklyPlan]); setIsEditingMealPlan(false); };
    const handleMealChange = (i, type, val) => { const u = [...editedMealPlan]; u[i] = { ...u[i], [type]: val }; setEditedMealPlan(u); };

    const handleCheckboxChange = (cat, item) => {
        setShoppingList(prev => {
            const newItem = { ...prev[cat][item], checked: !prev[cat][item].checked };
            return { ...prev, [cat]: { ...prev[cat], [item]: newItem } };
        });
    };

    const handleAddItem = () => {
        const { category, item } = newItemInput;
        if (category && item.trim()) {
            setShoppingList(prev => ({ 
                ...prev, 
                [category]: { 
                    ...prev[category], 
                    [item.trim()]: { checked: false, isNew: true } 
                } 
            }));
            setNewItemInput({ category: '', item: '' });
        }
    };

    const handleDeleteItem = (cat, item) => {
        setShoppingList(prev => {
            const nextCat = { ...prev[cat] };
            delete nextCat[item];
            return { ...prev, [cat]: nextCat };
        });
    };

    const calendarDays = generateCalendarDays();

    return (
        <div className="planner-page">
            <Header />
            <main className="planner-content">
                <h1>Planificador de Comidas</h1>
                <div className="planner-layout">
                    <div className="planner-column-left">
                        {/* CALENDARIO */}
                        <section className="calendar-section card" style={{ position: 'relative' }}>
                            <div className="calendar-header">
                                <button onClick={goToPreviousMonth} className="calendar-nav-button"><ChevronLeft /></button>
                                <div className="calendar-title"><h2>{formatMonthYear(currentDate)}</h2><button onClick={goToToday} className="today-button">Hoy</button></div>
                                <button onClick={goToNextMonth} className="calendar-nav-button"><ChevronRight /></button>
                            </div>
                            <div className="calendar-grid">
                                <div className="calendar-weekdays"><span>DO</span><span>LU</span><span>MA</span><span>MI</span><span>JU</span><span>VI</span><span>SA</span></div>
                                <div className="calendar-days">
                                    {calendarDays.map((day, index) => (
                                        <div key={index} className={`calendar-day ${day.isCurrentMonth ? 'current-month' : 'other-month'} ${day.isToday ? 'today' : ''} ${isDateSelected(day.date) ? 'selected' : ''} ${hasEvent(day.date) ? 'has-event' : ''}`} onClick={() => handleDateSelect(day.date)} onMouseEnter={() => setHoveredDate(day.date)} onMouseLeave={() => setHoveredDate(null)}>
                                            <span>{formatDay(day.date)}</span>
                                            {hasEvent(day.date) && <div className="event-dot"></div>}
                                            {hasEvent(day.date) && hoveredDate && hoveredDate.toDateString() === day.date.toDateString() && !isPopupOpen && (<div className="event-tooltip">{getEventTitle(day.date)}</div>)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {isPopupOpen && (
                                <div className="calendar-event-popup">
                                    <div className="popup-header"><span className="popup-date-label">{selectedDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric' })}</span><button className="close-popup-btn" onClick={() => setIsPopupOpen(false)}><X size={16} /></button></div>
                                    <div className="popup-body"><label className="popup-label">Evento</label><input type="text" className="popup-input" placeholder="Ej: Cena especial..." value={eventInput} onChange={(e) => setEventInput(e.target.value)} autoFocus /></div>
                                    <div className="popup-footer"><button className="popup-delete-btn" onClick={handleDeleteEvent} title="Borrar"><Trash2 size={16} /></button><button className="popup-save-btn" onClick={handleSaveEvent}>Guardar</button></div>
                                </div>
                            )}
                            {!isPopupOpen && <div className="selected-date-info"><strong>Fecha seleccionada:</strong> {selectedDate.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>}
                        </section>

                        {/* PLAN SEMANAL */}
                        <section className="meal-plan-section card">
                            <div className="section-header">
                                <h2>Plan de Comidas Semanal</h2>
                                <div className="section-actions">
                                    {!isEditingMealPlan && (<button className="action-button export-button" onClick={() => exportAsImage(mealPlanRef, "plan-semanal.png")}><ImageIcon size={16} /> Exportar imagen</button>)}
                                    {!isEditingMealPlan ? (<button className="action-button edit-button" onClick={handleEditMealPlan}><Edit size={16} /> Editar</button>) : (<><button className="action-button save-button" onClick={handleSaveMealPlan}><Save size={16} /> Guardar</button><button className="action-button cancel-button" onClick={handleCancelMealPlan}>Cancelar</button></>)}
                                </div>
                            </div>
                            <div className="meal-plan-table-container" ref={mealPlanRef}>
                                <table className="meal-plan-table">
                                    <thead><tr><th>Día</th><th>Desayuno</th><th>Almuerzo</th><th>Cena</th></tr></thead>
                                    <tbody>
                                        {(isEditingMealPlan ? editedMealPlan : weeklyPlan).map((item, index) => (
                                            <tr key={index}>
                                                <td className="day-cell">{item.day}</td>
                                                <td>{isEditingMealPlan ? <input type="text" value={item.breakfast} onChange={(e) => handleMealChange(index, 'breakfast', e.target.value)} className="meal-input"/> : item.breakfast}</td>
                                                <td>{isEditingMealPlan ? <input type="text" value={item.lunch} onChange={(e) => handleMealChange(index, 'lunch', e.target.value)} className="meal-input"/> : item.lunch}</td>
                                                <td>{isEditingMealPlan ? <input type="text" value={item.dinner} onChange={(e) => handleMealChange(index, 'dinner', e.target.value)} className="meal-input"/> : item.dinner}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <div className="watermark-export">Generado por SmartChef</div>
                            </div>
                        </section>
                    </div>

                    <aside className="planner-column-right">
                        {/* LISTA DE COMPRAS */}
                        <section className="shopping-list-section card">
                            <div className="section-header">
                                <h2>Lista de Compras</h2>
                                <div className="section-actions">
                                    {/* BOTÓN EXPORTAR IMAGEN PARA LISTA DE COMPRAS */}
                                    {!isEditingShoppingList && (
                                        <button className="action-button export-button" onClick={() => exportAsImage(shoppingListRef, "lista-compras.png")} title="Guardar como imagen">
                                            <ImageIcon size={16} />
                                        </button>
                                    )}

                                    {!isEditingShoppingList ? (
                                        <button className="action-button edit-button" onClick={() => setIsEditingShoppingList(true)}><Edit size={16} /> Editar</button>
                                    ) : (
                                        <button className="action-button save-button" onClick={() => setIsEditingShoppingList(false)}><Save size={16} /> Guardar</button>
                                    )}
                                </div>
                            </div>

                            {isEditingShoppingList && (
                                <div className="add-item-section">
                                    <h3>Agregar Producto</h3>
                                    <div className="add-item-form">
                                        <select value={newItemInput.category} onChange={(e) => setNewItemInput(p => ({...p, category: e.target.value}))} className="category-select"><option value="">Categoría</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select>
                                        <input type="text" placeholder="Producto" value={newItemInput.item} onChange={(e) => setNewItemInput(p => ({...p, item: e.target.value}))} className="item-input" />
                                        <button className="add-button" onClick={handleAddItem}><Plus size={16} /></button>
                                    </div>
                                </div>
                            )}

                            {/* REFERENCIA PARA EXPORTAR SOLO LA LISTA */}
                            <div className="shopping-list-container" ref={shoppingListRef}>
                                <div className="shopping-categories">
                                    {Object.entries(shoppingList).map(([category, items]) => (
                                        <div key={category} className="category-group">
                                            <h3>{category}</h3>
                                            {Object.entries(items).map(([item, data]) => (
                                                // CLASE CONDICIONAL: 'checked-item' solo si data.checked es true
                                                <div key={item} className={`checkbox-item ${data.checked ? 'checked-item' : ''}`}>
                                                    <input 
                                                        type="checkbox" 
                                                        id={`item-${category}-${item}`} 
                                                        checked={data.checked}
                                                        onChange={() => handleCheckboxChange(category, item)}
                                                    />
                                                    <label htmlFor={`item-${category}-${item}`}>{item}</label>
                                                    {isEditingShoppingList && (<button className="delete-item-button" onClick={() => handleDeleteItem(category, item)}><Trash2 size={14} /></button>)}
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                                <div className="watermark-export" style={{display: 'none'}}>Lista de Compras - SmartChef</div>
                            </div>
                        </section>
                    </aside>
                </div>
            </main>
        </div>
    );
};

export default Planificador;