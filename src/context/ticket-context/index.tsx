import { createContext, useState, useEffect } from 'react';
import { TicketType } from 'src/types/ticket';
// import { TicketData } from 'src/api/ticket/ticket-data'; // DEPRECATED - api folder removed

export interface TicketContextType {
  tickets: TicketType[];
  deleteTicket: (id: number) => void;
  setTicketSearch: (searchTerm: string) => void;
  searchTickets: (searchTerm: string) => void;
  ticketSearch: string;
  filter: string;
  error: string | Error | null;
  loading: boolean;
  setFilter: (filter: string) => void;
  addTicket: (ticket: TicketType) => void;
  editTicket: (ticket: TicketType) => void;
}

export const TicketContext = createContext<TicketContextType>({} as TicketContextType);

export const TicketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [ticketSearch, setTicketSearch] = useState<string>('');
  const [filter, setFilter] = useState<string>('total_tickets');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | Error | null>(null);

  // Initialize tickets
  useEffect(() => {
    try {
      // setTickets(TicketData); // DEPRECATED - api folder removed
    } catch (err: unknown) {
      setError(err instanceof Error ? err : String(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Add ticket
  const addTicket = (newTicket: TicketType) => {
    // Push to TicketData array
    // TicketData.push(newTicket); // DEPRECATED - api folder removed
    setTickets((prev) => [...prev, newTicket]);
  };

  // Edit ticket
  const editTicket = (updatedTicket: TicketType) => {
    setTickets((prev) =>
      prev.map((t) => (t.Id === updatedTicket.Id ? updatedTicket : t))
    );
  };

  // Delete ticket
  const deleteTicket = (id: number) => {
    setTickets((prev) => prev.filter((t) => t.Id !== id));
  };

  const searchTickets = (searchTerm: string) => {
    setTicketSearch(searchTerm);
  };

  return (
    <TicketContext.Provider
      value={{
        tickets,
        error,
        loading,
        deleteTicket,
        setTicketSearch,
        searchTickets,
        ticketSearch,
        filter,
        setFilter,
        addTicket,
        editTicket,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
};
