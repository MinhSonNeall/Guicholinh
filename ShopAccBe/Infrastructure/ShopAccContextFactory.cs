using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using System.IO;

namespace Infrastructure
{
    public class ShopAccContextFactory : IDesignTimeDbContextFactory<ShopAccContext>
    {
        public ShopAccContext CreateDbContext(string[] args)
        {
            var basePath = Directory.GetCurrentDirectory();
            var config = new ConfigurationBuilder()
                .SetBasePath(basePath)
                .AddJsonFile(Path.Combine(basePath, "../ShopAccBe/appsettings.json"), optional: true)
                .AddJsonFile(Path.Combine(basePath, "../ShopAccBe/appsettings.Development.json"), optional: true)
                .Build();

            var connectionString = config.GetConnectionString("DefaultConnection")
                ?? "Server=.;Database=ShopAccDb;Trusted_Connection=True;TrustServerCertificate=True;";

            var optionsBuilder = new DbContextOptionsBuilder<ShopAccContext>();
            optionsBuilder.UseSqlServer(connectionString, sql => sql.MigrationsAssembly("Infrastructure"));

            return new ShopAccContext(optionsBuilder.Options);
        }
    }
}
