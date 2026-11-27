export interface Group {
  id: string;
  code: string;
  name: string;
  reveal_date: string;
  reveal_time?: string;
  suggested_value: string;
  rules: string;
  organizer_id: string;
  drawn_at: string | null;
  created_at: string;
}

export interface Participant {
  id: string;
  group_id: string;
  user_id: string;
  display_name: string;
  gift_hints: string;
  created_at: string;
  updated_at: string;
}

export interface Restriction {
  id: string;
  group_id: string;
  giver_id: string;
  blocked_receiver_id: string;
  created_at: string;
}

export interface Match {
  id: string;
  group_id: string;
  giver_id: string;
  giver_user_id: string;
  receiver_id: string;
  created_at: string;
}

export interface GroupInviteInfo {
  id: string;
  code: string;
  name: string;
  reveal_date: string;
  reveal_time?: string;
  suggested_value: string;
  rules: string;
  is_drawn: boolean;
}

export interface DrawPair {
  giver_id: string;
  giver_user_id: string;
  receiver_id: string;
}
