export type TicketType = {
    id: string;
    ticket_number: number;
    title: string;
    description: string;
    type: string;
    priority: string;
    status: string;
    category: string;
    created_at: string;
    created_by?: string;
  };
  
  export type CommentType = {
    id: string;
    content: string;
    created_at: string;
    author_name?: string; 
    user_id?: string;
  };