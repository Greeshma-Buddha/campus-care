export const sendPermissionLetterAlert = async (data: any) => {
  console.log('Permission Letter Request:', data);
};

export const sendHarassmentAlert = async (
  category: string,
  description: string,
  location: string,
  isAnonymous: boolean,
  studentName?: string
) => {
  console.log('Harassment Alert:', { category, description, location, isAnonymous, studentName });
};
