export type DiaryEntry = {
  id: string;
  title: string;
  text: string;
  icon: string;
  date: string;
  useremail: string;
};

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  Entry: { entry?: DiaryEntry };
};

export type TabParamList = {
  Profile: undefined;
  Agenda: undefined;
};
