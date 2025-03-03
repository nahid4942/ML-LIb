package assignment2;

public class CellPhone {
    public String model = "unknown"; 
    private String[] contacts = new String[3]; 
    private int contactCount = 0; 

    
    public void printdetails() 
    {
        System.out.println("Phone Model " + model);

        System.out.println("Contacts Stored " + contactCount);
        if (contactCount > 0) 
        {
            System.out.println("Stored Contacts:");

            for (int i = 0; i < contactCount; i++) 
            {
                System.out.println(contacts[i]);
            }
        }
    }

    
    public void storeContact(String contact) 
    {
        
        if (contactCount < 3) 
        {
            contacts[contactCount] = contact; 
            contactCount++; 

            System.out.println("Contact Stored");

        } else 
        {
            System.out.println("Memory full. New contact can't be stored.");
        }
    }
}