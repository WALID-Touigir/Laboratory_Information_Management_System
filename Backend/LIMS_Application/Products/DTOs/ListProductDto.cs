using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Products.DTOs
{

    public class ListProductDto // for product list name and ID only 
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;
    }
}
